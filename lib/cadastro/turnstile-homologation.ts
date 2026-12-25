// TEMPORARY: remove these files and runtime test variables after homologation.
// Never use this endpoint for customer data, CNPJ, CPF or email delivery.
import {createHash,timingSafeEqual} from "node:crypto";
import {registrationEnabled,result,smallJson,rateAvailable} from "./server";
import {publicTurnstileSiteKey,verifyTurnstile,type Verification,type TurnstileAction} from "./turnstile";
import {takeGlobalRate,type GlobalRateResult} from "./global-rate";
const host="www.opticom.com.br",origin="https://"+host;
const windowMax=15*60*1000;
function timestamp(value:string|undefined){
  if(!value||!/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/.test(value))return NaN;
  const d=new Date(value);return Number.isFinite(d.getTime())&&d.toISOString()===value.replace("Z",".000Z")?d.getTime():NaN;
}
export function testWindow(env:NodeJS.ProcessEnv=process.env,now=Date.now()){
  if(registrationEnabled()||env.OPTICOM_CADASTRO_PREVIEW==="1"||env.CADASTRO_TURNSTILE_TEST_ENABLED!=="1")return null;
  const begin=timestamp(env.CADASTRO_TURNSTILE_TEST_NOT_BEFORE),end=timestamp(env.CADASTRO_TURNSTILE_TEST_EXPIRES_AT),digest=env.CADASTRO_TURNSTILE_TEST_TOKEN_SHA256;
  if(!Number.isFinite(begin)||!Number.isFinite(end)||end<=begin||end-begin>windowMax||now<begin||now>=end||!digest||!/^([a-f0-9]{64})$/.test(digest))return null;
  return {digest:Buffer.from(digest,"hex")};
}
export function homologationSiteKey(requestHost:string|null,forwardedHost:string|null){
  if(requestHost!==host||(forwardedHost!==null&&forwardedHost!==host)||!testWindow())return null;
  return publicTurnstileSiteKey(); // Public key only, never the Siteverify secret.
}
type Dependencies={
  env?:NodeJS.ProcessEnv;now?:()=>number;configured?:()=>boolean;rate?:()=>boolean;
  verify?:(token:unknown,action:TurnstileAction,origin:string|null)=>Promise<Verification>;
  counter?:()=>Promise<GlobalRateResult>;
};
const tokenOk=(token:unknown):token is string=>typeof token==="string"&&token.length>=1&&token.length<=2048&&/^[\x21-\x7e]+$/.test(token);
export function createHomologationHandler(deps:Dependencies={}){
  let consumed=false;
  const now=deps.now??Date.now,configured=deps.configured??(()=>!!publicTurnstileSiteKey());
  const rate=deps.rate??(()=>rateAvailable("turnstile-homologacao-temp",12,60_000));
  const verify=deps.verify??verifyTurnstile,counter=deps.counter??(()=>takeGlobalRate("homologacao"));
  return async(request:Request):Promise<Response>=>{
    const closed=()=>result({status:"unavailable"},404);
    const settings=testWindow(deps.env??process.env,now()),forwarded=request.headers.get("x-forwarded-host");
    if(!settings||!configured()||consumed||request.method!=="POST"||request.url.includes("?")||
      request.headers.get("host")!==host||(forwarded!==null&&forwarded!==host)||request.headers.get("origin")!==origin||!rate())return closed();
    const provided=/^Bearer ([A-Za-z0-9_-]{43})$/.exec(request.headers.get("authorization")??"")?.[1];
    if(!provided||!timingSafeEqual(createHash("sha256").update(provided,"ascii").digest(),settings.digest))return closed();
    let body:unknown;
    try{body=await smallJson(request,4350);}catch{return closed();}
    if(!body||typeof body!=="object"||Array.isArray(body))return closed();
    const fields=body as Record<string,unknown>;
    if(Object.keys(fields).length!==2||!tokenOk(fields.lookupToken)||!tokenOk(fields.submitToken)||fields.lookupToken===fields.submitToken)return closed();
    // Recheck after asynchronous parsing; consume exactly one operator attempt
    // per process. Siteverify itself rejects token reuse across processes.
    if(consumed||!testWindow(deps.env??process.env,now()))return closed();
    consumed=true;
    try{
      if(await verify(fields.lookupToken,"cnpj_lookup",origin)!=="ok")return result({status:"turnstile_not_verified"},403);
      if(await verify(fields.submitToken,"register_submit",origin)!=="ok")return result({status:"turnstile_not_verified"},403);
      const state=await counter();
      return result({status:"turnstile_verified",counter:state},state==="allowed"?200:state==="limited"?429:503);
    }catch{return result({status:"unavailable"},503);}
  };
}
