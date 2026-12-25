import type {Registration} from "./schema";
import {createHash} from "node:crypto";

export const registrationRecipient="financeiro@opticom.com.br";

export function isVerifiedSenderConfigured(value:string|undefined):value is string {
  // Configuration must be a mailbox from the domain verified in Resend, never its onboarding sandbox.
  return !!value && /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@(?:[a-zA-Z0-9-]+\.)+opticom\.com\.br$|^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@opticom\.com\.br$/.test(value);
}
const names:Record<string,string>={cnpj:"CNPJ",legalName:"Razão social",tradeName:"Nome fantasia",status:"Situação informada",stateRegistration:"Inscrição estadual",email:"E-mail",phone:"Telefone",whatsapp:"WhatsApp",cep:"CEP",street:"Logradouro",number:"Número",district:"Bairro",city:"Cidade",uf:"UF",complement:"Complemento",name:"Nome completo",cpf:"CPF",birthDate:"Data de nascimento",company:"Empresa",businessType:"Tipo de empresa",focus:"Foco",interested:"Interesse no portfólio",channel:"Canal",origin:"Origem",notes:"Observações",marketing:"Marketing (opcional)",acknowledged:"Dados revisados e aviso lido"};
function lines(object:Record<string,string|boolean|string[]>,keys:readonly string[]) {
  // Only known fields are included; plain text email, no user input in HTML or headers.
  return keys.map(key=> { const value=object[key]; return names[key]+": "+(typeof value==="boolean"?(value?"Sim":"Não"):Array.isArray(value)?value.join(", ")||"Não informado":value||"Não informado"); }).join("\n");
}
export const companyKeys=["cnpj","legalName","tradeName","status","stateRegistration","email","phone","whatsapp","cep","street","number","district","city","uf","complement"] as const;
export function buildRegistrationMail(registration:Registration,verifiedSender:string) {
  if(!isVerifiedSenderConfigured(verifiedSender))throw new Error("Remetente não configurado");
  const body=[
    "NOVO CADASTRO COMERCIAL — OPTICOM",
    "Dados informados pelo solicitante. Confirme os dados fiscais e cadastrais antes de aprovar o cliente.",
    "DADOS DA EMPRESA\n"+lines(registration.company,companyKeys),
    "SÓCIO ADMINISTRADOR\n"+lines(registration.administrator,["name","cpf","birthDate","whatsapp"]),
    ...(registration.references.length?registration.references.map((r,i)=>"REFERÊNCIA "+(i+1)+"\n"+lines(r,["company","phone"])):["REFERÊNCIAS: nenhuma informada"]),
    "PERFIL COMERCIAL\n"+lines(registration.extra,["businessType","focus","interested","channel","origin","notes","marketing","acknowledged"]),
  ].join("\n\n");
  return {message:{from:"Opticom Cadastro <"+verifiedSender+">",to:[registrationRecipient],subject:"[Opticom] Novo cadastro comercial",text:body},idempotencyKey:"cadastro-"+createHash("sha256").update(body).digest("hex")};
}
export async function deliverRegistration(registration:Registration,verifiedSender:string,send:(message:ReturnType<typeof buildRegistrationMail>["message"],options:{idempotencyKey:string})=>Promise<{error?:unknown;data?:{id?:string}|null}>) {
  const {message,idempotencyKey}=buildRegistrationMail(registration,verifiedSender);
  const sent=await send(message,{idempotencyKey});
  if(sent.error||!sent.data?.id)throw new Error("Falha de entrega ao provedor");
}
