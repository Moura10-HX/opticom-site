import {createHash} from "node:crypto";
import type {GlobalRateResult} from "./global-rate";
import {parseRegistration,type Registration} from "./schema";
import {parseTransferConsent} from "./consent";

const UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
export const validSubmissionId=(value:unknown):value is string=>typeof value==="string"&&UUID.test(value);
// Stable across application restarts: derived only from the random UUIDv4,
// never from registration data. Protocol is not an authentication credential.
export function submissionProtocol(id:string){
  if(!validSubmissionId(id))throw Error("Operação inválida.");
  return "CAD-"+createHash("sha256").update("opticom-cadastro-v1:").update(id).digest("hex").slice(0,32).toUpperCase();
}
type RecordState="pending"|"accepted"|"uncertain";
type Entry={protocol:string;state:RecordState;expires:number};
type Claim={status:"new"|"pending"|"accepted"|"uncertain";protocol:string}|{status:"limited"};

// ONLY random operation IDs, protocol, status and expiry. No PII, no hashes of
// form/CPF/CNPJ/IP, no form copies, no durable file or database.
export class SubmissionLedger {
  private entries=new Map<string,Entry>();
  constructor(private clock=Date.now,private ttlMs=24*60*60*1000,private maximum=2000){}
  claim(id:string):Claim {
    if(!validSubmissionId(id))return {status:"limited"};
    const now=this.clock();
    for(const [key,row] of this.entries)if(row.state!=="pending"&&row.expires<=now)this.entries.delete(key);
    const known=this.entries.get(id);
    if(known)return {status:known.state,protocol:known.protocol};
    if(this.entries.size>=this.maximum)return {status:"limited"};
    const protocol=submissionProtocol(id);
    this.entries.set(id,{protocol,state:"pending",expires:now+this.ttlMs});
    return {status:"new",protocol};
  }
  // No delivery was attempted if the distributed limiter rejects or fails.
  releaseBeforeDelivery(id:string) {
    if(this.entries.get(id)?.state==="pending")this.entries.delete(id);
  }
  finish(id:string,state:"accepted"|"uncertain") {
    const known=this.entries.get(id);
    if(known?.state==="pending"){
      known.state=state;known.expires=this.clock()+this.ttlMs;
    }
  }
}
const ledger=new SubmissionLedger();
export type SubmissionResult={status:number;body:{success?:boolean;protocol?:string;error?:string;message?:string;uncertain?:boolean;retrySafe?:boolean}};
type Dependencies={
  verify:(token:unknown)=>Promise<"ok"|"invalid"|"unavailable">;
  takeRate:()=>boolean;
  takeDistributedRate:()=>Promise<GlobalRateResult>;
  send:(registration:Registration,protocol:string)=>Promise<void>;
  ledger?:SubmissionLedger;
};
function fail(status:number,error:string,protocol?:string,uncertain=false,retrySafe=false):SubmissionResult{
  return {status,body:{error,...(protocol?{protocol}:{}),...(uncertain?{uncertain:true}:{}),...(retrySafe?{retrySafe:true}:{})}};
}
const accepted=(protocol:string):SubmissionResult=>({status:200,body:{success:true,protocol,message:"Solicitação aceita para encaminhamento ao Financeiro. O envio não representa aprovação automática."}});
const ambiguous="Não foi possível confirmar a aceitação do e-mail. Não envie novamente; consulte a Opticom pelo protocolo informado.";

export async function submitByEmail(body:unknown,deps:Dependencies):Promise<SubmissionResult>{
  if(!body||typeof body!=="object"||Array.isArray(body))return fail(400,"Dados inválidos.");
  const value=body as Record<string,unknown>;
  const registration=parseRegistration(value.registration);
  if(!registration||!validSubmissionId(value.submissionId))return fail(400,"Revise o preenchimento dos campos obrigatórios.");
  const consent=parseTransferConsent(value.transferConsent);
  if(!consent)return fail(400,"Confirme o aceite específico da transferência internacional antes de enviar.");
  // The server reconstructs the receipt from validated fields. No client-supplied
  // consent text, no PII in the ledger. Preserve the same body across retries.
  registration.transferConsent=consent;
  // Global in-process cap. Distributed no-body rate protection is a release
  // requirement; no PII-based rate keys or durable idempotency store.
  if(!deps.takeRate())return fail(429,"Limite temporário de envios. Tente novamente mais tarde.");
  const verification=await deps.verify(value.turnstileToken);
  if(verification!=="ok")return fail(verification==="invalid"?403:503,verification==="invalid"?"Confirme novamente a verificação de segurança.":"Verificação de segurança indisponível.",undefined,false,true);
  const active=deps.ledger||ledger,claim=active.claim(value.submissionId);
  if(claim.status==="limited")return fail(429,"Limite temporário de envios. Tente novamente mais tarde.");
  if(claim.status==="accepted")return accepted(claim.protocol);
  if(claim.status==="pending")return fail(409,"O envio já está em andamento. Aguarde a confirmação; consulte a Opticom pelo protocolo.",claim.protocol,true);
  if(claim.status==="uncertain")return fail(409,ambiguous,claim.protocol,true);
  // Only a validated new operation spends an anonymous global slot. An
  // invalid challenge or duplicate never touches Cloudflare storage.
  let global:GlobalRateResult="unavailable";
  try{global=await deps.takeDistributedRate();}catch{/* fail closed */}
  if(global!=="allowed"){
    active.releaseBeforeDelivery(value.submissionId);
    return fail(global==="limited"?429:503,global==="limited"?"Limite temporário de envios. Tente novamente mais tarde.":"Verificação de segurança temporariamente indisponível. Tente novamente mais tarde.",undefined,false,true);
  }
  try{
    await deps.send(registration,claim.protocol);
    active.finish(value.submissionId,"accepted");
    return accepted(claim.protocol);
  }catch{
    // The provider may have accepted the message before a timeout; no automatic retry or
    // fallback. Never log the provider exception, message or form payload.
    active.finish(value.submissionId,"uncertain");
    return fail(503,ambiguous,claim.protocol,true);
  }
}
