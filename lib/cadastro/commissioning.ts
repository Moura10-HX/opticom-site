import {createHash, timingSafeEqual} from "node:crypto";
import {buildRegistrationMail,registrationRecipient} from "./mail";
import {Resend} from "resend";
import {parseRegistration,emptyExtra,type Registration} from "./schema";
import {result,rateAvailable} from "./server";

// Fixed internal-only sample; no request values ever reach the email formatter.
export function commissioningFixture():Registration {
  const registration=parseRegistration({
    company:{cnpj:"L9.J5B.YRT/0001-01",legalName:"ÓTICA DEMONSTRAÇÃO LTDA (FICTÍCIA)",tradeName:"Ótica Exemplo",status:"Ativa (simulada)",stateRegistration:"Isento (exemplo)",email:"contato@example.invalid",phone:"43900000000",whatsapp:"43900000001",cep:"86000000",street:"Rua Exemplo",number:"100",district:"Centro",city:"Londrina",uf:"PR",complement:"Sala fictícia"},
    administrator:{name:"Pessoa de Exemplo",cpf:"123.456.789-09",birthDate:"15/06/1980",whatsapp:"43900000002"},
    references:[{company:"Fornecedor fictício",phone:"43900000003"}],
    extra:{...emptyExtra,businessType:"Ótica independente",focus:"Ambos",interested:["Hayamax","Zeiss"],channel:"Loja física",origin:"Indicação",notes:"TESTE INTERNO DE COMISSIONAMENTO RESEND. Dados exclusivamente fictícios. Não cadastrar no ERP SAO. Excluir mensagens recebida e enviada após confirmar teste.",marketing:false,acknowledged:true}
  });
  if(!registration)throw Error("Fixture indisponível.");
  return registration;
}
const canonicalHost="www.opticom.com.br";
const canonicalOrigin="https://"+canonicalHost;
const maxWindowMs=15*60*1000;
function timestamp(value:string|undefined):number {
  if(!value||!/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/.test(value))return NaN;
  const date=new Date(value),ms=date.getTime();
  return Number.isFinite(ms)&&date.toISOString()===value.replace("Z",".000Z")?ms:NaN;
}
type CommissioningConfig={apiKey:string;digest:Buffer};
export function commissioningConfig(env:NodeJS.ProcessEnv,now:number):CommissioningConfig|null {
  if(env.CADASTRO_RESEND_TEST_ENABLED!=="1" || env.OPTICOM_CADASTRO_PREVIEW==="1")return null;
  const start=timestamp(env.CADASTRO_RESEND_TEST_NOT_BEFORE),end=timestamp(env.CADASTRO_RESEND_TEST_EXPIRES_AT);
  const digest=env.CADASTRO_RESEND_TEST_TOKEN_SHA256;
  if(!Number.isFinite(start)||!Number.isFinite(end)||end<=start||end-start>maxWindowMs||now<start||now>=end||!digest||!/^([0-9a-f]{64})$/.test(digest))return null;
  const apiKey=env.CADASTRO_RESEND_API_KEY,from=env.CADASTRO_FROM_EMAIL?.trim();
  // Only the verified registration sender, never the generic contact key or fallback.
  if(!apiKey||apiKey.length<12||apiKey.length>256||!/^[A-Za-z0-9_-]+$/.test(apiKey) ||
    !from||! /^(?:cadastro@mailer\.opticom\.com\.br|[A-Za-zÀ-ÿ0-9 ._-]{1,64} <cadastro@mailer\.opticom\.com\.br>)$/.test(from))return null;
  return {apiKey,digest:Buffer.from(digest,"hex")};
}
function validRequest(request:Request) {
  const host=request.headers.get("host"),forwarded=request.headers.get("x-forwarded-host");
  return request.method==="POST" && request.headers.get("origin")===canonicalOrigin &&
    host===canonicalHost && (!forwarded || forwarded===canonicalHost) &&
    !new URL(request.url).search &&
    (request.headers.get("content-length")===null||request.headers.get("content-length")==="0") &&
    !request.headers.get("transfer-encoding");
}
// Next's HTTP adapter may expose an empty stream for a bodyless POST.
async function emptyBody(request:Request):Promise<boolean>{
  if(!request.body)return true;
  const reader=request.body.getReader();
  let timer:ReturnType<typeof setTimeout>|undefined;
  try{
    return await Promise.race([
      reader.read().then(chunk=>chunk.done===true),
      new Promise<boolean>(resolve=>{timer=setTimeout(()=>resolve(false),1500);})
    ]);
  }catch{return false;}
  finally{
    if(timer)clearTimeout(timer);
    void reader.cancel().catch(()=>{});
  }
}
// Reuse only the already-reviewed plain-text formatter. The Resend sender
// is fixed separately; no actual Titan transport is created by this test.
// Stable, derived idempotency key/body across process restart; no raw token sent.
export function commissioningMessage(config:CommissioningConfig){
  const attempt=createHash("sha256").update("opticom-resend-commission-v1:").update(config.digest).digest("hex");
  const protocol="CAD-"+attempt.slice(0,32).toUpperCase();
  const formatted=buildRegistrationMail(commissioningFixture(),"cadastro@opticom.com.br",protocol);
  return {payload:{from:"Opticom Cadastro <cadastro@mailer.opticom.com.br>",to:[registrationRecipient],
    subject:"[TESTE FICTÍCIO] "+String(formatted.subject),text:String(formatted.text)},idempotencyKey:"opticom-resend-test-"+attempt};
}
type SendResult={data?:{id?:string}|null;error?:unknown};
type sendCommissioning=(apiKey:string,payload:ReturnType<typeof commissioningMessage>["payload"],idempotencyKey:string)=>Promise<SendResult>;
const sendResend:sendCommissioning=(apiKey,payload,idempotencyKey)=>new Resend(apiKey).emails.send(payload,{idempotencyKey});
type Dependencies={
  env?:NodeJS.ProcessEnv;
  now?:()=>number;
  takeRate?:()=>boolean;
  send?:sendCommissioning;
};
// Per-process single attempt, consumed before invoking Resend. Restart/scale can
// reset this guard: operators must use the token once and disable immediately. Resend idempotency additionally deduplicates the same key.
export function createCommissioningHandler(deps:Dependencies={}) {
  let consumed=false;
  const now=deps.now??Date.now;
  const rate=deps.takeRate??(()=>rateAvailable("resend-commissioning",12,60_000));
  const send=deps.send??sendResend;
  return async (request:Request):Promise<Response>=>{
    const unavailable=()=>result({status:"unavailable"},404);
    const settings=commissioningConfig(deps.env??process.env,now());
    if(!settings||consumed||!validRequest(request)||!rate())return unavailable();
    // Standard Authorization header; no token in URL, body, or response.
    const bearer=request.headers.get("authorization")??"";
    const token=/^Bearer ([A-Za-z0-9_-]{43})$/.exec(bearer)?.[1];
    if(!token)return unavailable();
    const candidate=createHash("sha256").update(token,"ascii").digest();
    if(!timingSafeEqual(candidate,settings.digest))return unavailable();
    if(!await emptyBody(request)||consumed)return unavailable();
    // Recheck the narrow validity window after authentication.
    if(!commissioningConfig(deps.env??process.env,now()))return unavailable();
    consumed=true;
    try{
      const message=commissioningMessage(settings);
      const response=await send(settings.apiKey,message.payload,message.idempotencyKey);
      if(response.error||!response.data?.id)return result({status:"uncertain"},503);
      return result({status:"accepted"},200);
    }catch{
      // Do not reveal provider errors or assume failed delivery; never retry.
      return result({status:"uncertain"},503);
    }
  };
}
