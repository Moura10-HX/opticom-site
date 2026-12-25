import {releaseReady,smtpReleaseReady} from "./server";
import {titanConfig,sendRegistrationTitan,type TitanConfig} from "./mail";
import {resendRegistrationConfig,sendRegistrationResend,type ResendConfig} from "./resend-mail";
import type {Registration} from "./schema";

export type DeliveryProvider="resend"|"titan";
export type DeliveryConfig={provider:"resend";config:ResendConfig}|{provider:"titan";config:TitanConfig};
export function selectedProvider():DeliveryProvider|null{
  const name=process.env.CADASTRO_EMAIL_PROVIDER;
  return name==="resend"||name==="titan"?name:null;
}
export function resendReleaseReady():boolean{
  return releaseReady()&&process.env.CADASTRO_RESEND_PROVIDER_APPROVED==="1"&&process.env.CADASTRO_RESEND_ACCOUNT_PROTECTED==="1"&&
    process.env.CADASTRO_FINANCE_MAILBOX_PROTECTED==="1"&&process.env.CADASTRO_INTERNATIONAL_TRANSFER_APPROVED==="1"&&
    process.env.CADASTRO_RESEND_TRANSFER_APPROVED==="1"&&process.env.CADASTRO_RESEND_RETENTION_APPROVED==="1";
}
// Explicit exclusive selection. No default or fallback (including on error).
// The public route/page STILL requires structural registrationEnabled().
export function configuredDelivery():DeliveryConfig|null{
  const provider=selectedProvider();
  if(provider==="resend"&&resendReleaseReady()){
    const config=resendRegistrationConfig();
    return config?{provider,config}:null;
  }
  if(provider==="titan"&&smtpReleaseReady()){
    const config=titanConfig();
    return config?{provider,config}:null;
  }
  return null;
}
export async function deliverRegistration(registration:Registration,delivery:DeliveryConfig,protocol:string):Promise<void>{
  switch(delivery.provider){
    case "resend":return sendRegistrationResend(registration,delivery.config,protocol);
    case "titan":return sendRegistrationTitan(registration,delivery.config,protocol);
  }
}
