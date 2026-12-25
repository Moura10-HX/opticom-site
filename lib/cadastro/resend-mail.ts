import {registrationMessageContent,registrationRecipient,validProtocol} from "./mail";
import type {Registration} from "./schema";
import {parseTransferConsent} from "./consent";

const API="https://api.resend.com/emails";
export const resendSender="cadastro@mailer.opticom.com.br";
export type ResendConfig={apiKey:string};
export function resendRegistrationConfig(env:NodeJS.ProcessEnv=process.env):ResendConfig|null {
  const apiKey=env.CADASTRO_RESEND_API_KEY,from=env.CADASTRO_FROM_EMAIL?.trim();
  // Dedicated sending-only domain key; do not fall back to generic RESEND_API_KEY.
  if(!apiKey||apiKey.length<12||apiKey.length>256||!/^re_[A-Za-z0-9_-]+$/.test(apiKey)||
    !from||!/^(?:cadastro@mailer\.opticom\.com\.br|[A-Za-zÀ-ÿ0-9 ._-]{1,64} <cadastro@mailer\.opticom\.com\.br>)$/.test(from))return null;
  return {apiKey};
}
export function buildResendRegistrationMail(registration:Registration,protocol:string){
  const content=registrationMessageContent(registration,protocol);
  return {from:"Opticom Cadastro <"+resendSender+">",to:[registrationRecipient],
    subject:content.subject,text:content.text};
}
export async function sendRegistrationResend(registration:Registration,config:ResendConfig,protocol:string):Promise<void>{
  if(!parseTransferConsent(registration.transferConsent)||!validProtocol(protocol)||!config.apiKey||!/^re_[A-Za-z0-9_-]+$/.test(config.apiKey))throw Error("Envio indisponível.");
  // SDK-independent single HTTPS POST, hard timeout, no retries/redirects.
  // Provider deduplication lasts for its documented window, not forever.
  // No PII in header, URL, idempotency key or application log.
  try{
    const response=await fetch(API,{
      method:"POST",headers:{Authorization:"Bearer "+config.apiKey,"Content-Type":"application/json",Accept:"application/json","Idempotency-Key":"opticom-registration-v1/"+protocol},
      body:JSON.stringify(buildResendRegistrationMail(registration,protocol)),
      signal:AbortSignal.timeout(12_000),redirect:"error",cache:"no-store",
    });
    if(!response.ok){void response.body?.cancel().catch(()=>{});throw Error("Aceitação de envio não confirmada.");}
    // Only the opaque ID is needed. Never expose or log provider response.
    const outcome:unknown=await response.json();
    if(!outcome||typeof outcome!=="object"||Array.isArray(outcome)||!("id" in outcome)||typeof outcome.id!=="string"||!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(outcome.id))throw Error("Aceitação de envio não confirmada.");
  }catch{throw Error("Aceitação de envio não confirmada.");}
}
