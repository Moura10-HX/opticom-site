import type { Registration } from "./schema";
import {transferConsentText,transferConsentDisclosure} from "./consent";
import { createTransport, type SendMailOptions } from "nodemailer";
import type SMTPTransport from "nodemailer/lib/smtp-transport";

export const registrationRecipient = "financeiro@opticom.com.br";
export const titanHost = "smtp.titan.email";
export type TitanConfig = { user: string; appPassword: string; port: 465 | 587 };
export const validProtocol = (value: unknown): value is string => typeof value === "string" && /^CAD-[A-F0-9]{32}$/.test(value);

export function isDedicatedSender(value: unknown): value is string {
  if (typeof value !== "string" || value.length > 80 || value !== value.toLowerCase()) return false;
  // Dedicated sender only; never authenticate as Financeiro or an unrelated mailbox.
  return /^[a-z0-9](?:[a-z0-9._-]{0,62}[a-z0-9])?@opticom\.com\.br$/.test(value)
    && !["financeiro", "contato", "admin", "administracao", "suporte", "comercial"].includes(value.split("@")[0]);
}
export function titanConfig(env: NodeJS.ProcessEnv = process.env): TitanConfig | null {
  const user=env.CADASTRO_TITAN_SMTP_USER, password=env.CADASTRO_TITAN_SMTP_APP_PASSWORD;
  const port=env.CADASTRO_TITAN_SMTP_PORT || "465";
  if(env.CADASTRO_TITAN_DEDICATED_SENDER_APPROVED!=="1" || !isDedicatedSender(user) || !password || password.length<8 || password.length>256 || /[\r\n\x00]/.test(password) || !["465","587"].includes(port))return null;
  return {user,appPassword:password,port:Number(port) as 465|587};
}
// Fixed provider and TLS. No user-configured host, insecure fallback, auth
// downgrade, debug logs, external attachment fetching, or pooled queue.
export function titanTransportOptions(config: TitanConfig): SMTPTransport.Options {
  if(!isDedicatedSender(config.user) || !config.appPassword || ![465,587].includes(config.port))throw Error("Configuração de envio indisponível.");
  return {
    host:titanHost,port:config.port,secure:config.port===465,requireTLS:config.port===587,
    ignoreTLS:false,opportunisticTLS:false,
    auth:{user:config.user,pass:config.appPassword},
    tls:{minVersion:"TLSv1.2",rejectUnauthorized:true,servername:titanHost},
    pool:false,logger:false,debug:false,
    connectionTimeout:10000,greetingTimeout:10000,socketTimeout:20000,
    disableFileAccess:true,disableUrlAccess:true,
  };
}
const labels:Record<string,string> = {
  cnpj:"CNPJ",legalName:"Razão social",tradeName:"Nome fantasia",status:"Situação cadastral informada",
  stateRegistration:"Inscrição estadual",email:"E-mail",phone:"Telefone",whatsapp:"WhatsApp",cep:"CEP",
  street:"Logradouro",number:"Número",district:"Bairro",city:"Cidade",uf:"UF",complement:"Complemento",
  name:"Nome completo",cpf:"CPF",birthDate:"Data de nascimento",company:"Empresa",businessType:"Tipo de empresa",
  interested:"Interesse no portfólio",channel:"Canal",origin:"Origem",notes:"Observações",
  marketing:"Deseja receber comunicações de marketing",acknowledged:"Dados revisados e aviso lido"
};
function safeLine(value:unknown):string {
  // Plain text only. Remove control/line break characters so a submitted value
  // cannot impersonate another labelled field or create message headers.
  if(typeof value==="boolean")return value?"Sim":"Não";
  if(Array.isArray(value))return value.map(safeLine).join(", ")||"Não informado";
  if(typeof value!=="string")return "Não informado";
  return value.replace(/[\x00-\x1f\x7f\u2028\u2029\u202a-\u202e\u2066-\u2069]/g," ").replace(/\s+/g," ").trim()||"Não informado";
}
const companyKeys=["cnpj","legalName","tradeName","status","stateRegistration","email","phone","whatsapp","cep","street","number","district","city","uf","complement"] as const;
function lines(object:Record<string,unknown>,keys:readonly string[]){
  return keys.map(k=>labels[k]+": "+safeLine(object[k])).join("\n");
}
export function registrationMessageContent(registration:Registration,protocol:string):{subject:string;text:string}{
  if(!validProtocol(protocol))throw Error("Configuração de envio indisponível.");
  const sections=[
    "NOVO CADASTRO OPTICOM",
    "Protocolo: "+protocol,
    "Solicitação para análise comercial. Confira os dados e documentos antes de aprovação; o envio do formulário não representa aprovação automática.",
    "01 — DADOS DA EMPRESA\n"+lines(registration.company,companyKeys),
    "02 — SÓCIO ADMINISTRADOR\n"+lines(registration.administrator,["name","cpf","birthDate","whatsapp"]),
    registration.references.length
      ?"03 — REFERÊNCIAS COMERCIAIS\n"+registration.references.map((r,i)=>"Referência "+(i+1)+"\n"+lines(r,["company","phone"])).join("\n\n")
      :"03 — REFERÊNCIAS COMERCIAIS\nNenhuma referência informada.",
    "04 — PERFIL COMERCIAL\n"+lines(registration.extra,["businessType","interested","channel","origin","notes","marketing","acknowledged"]),
    ...(registration.transferConsent?[
      "REGISTRO DE ACEITE — TRANSFERÊNCIA INTERNACIONAL\nVersão: "+registration.transferConsent.version+
      "\nAceite declarado (UTC): "+registration.transferConsent.acceptedAt+
      "\nDeclaração: "+transferConsentText+"\nAutorização específica em destaque: "+transferConsentDisclosure+
      "\nVincule este aceite, sua versão, data e protocolo ao cadastro no ERP SAO antes de excluir o e-mail; confira a identidade do titular na análise."
    ]:[]),
    "USO INTERNO E CONFIDENCIAL\nAcesso exclusivo da equipe autorizada. Não encaminhe nem copie dados pessoais para caixas não autorizadas. Após confirmar transferência integral ao ERP SAO, exclua a mensagem de recebimento e eventual cópia enviada, incluindo lixeira e arquivos locais segundo a política aprovada. Pendentes ou não aprovados: prazo máximo de 90 dias após a última análise, ressalvadas exceções legais documentadas."
  ];
  return {subject:"Novo cadastro Opticom — protocolo "+protocol,text:sections.join("\n\n")};
}
export function buildRegistrationMail(registration:Registration,sender:string,protocol:string):SendMailOptions{
  if(!isDedicatedSender(sender))throw Error("Configuração de envio indisponível.");
  const content=registrationMessageContent(registration,protocol);
  return {
    from:{name:"Opticom Cadastro",address:sender},to:[registrationRecipient],
    envelope:{from:sender,to:[registrationRecipient]},
    subject:content.subject,
    messageId:"<"+protocol.toLowerCase()+"@opticom.com.br>",
    text:content.text,
    disableFileAccess:true,disableUrlAccess:true
  };
}
type Sender = {sendMail: (message:SendMailOptions)=>Promise<{accepted?:unknown[];rejected?:unknown[]}>};
export async function sendRegistrationWithTransport(registration:Registration,sender:string,protocol:string,transport:Sender):Promise<void>{
  const result=await transport.sendMail(buildRegistrationMail(registration,sender,protocol));
  if(!Array.isArray(result.accepted)||result.accepted.length!==1||result.accepted[0]!==registrationRecipient||!Array.isArray(result.rejected)||result.rejected.length!==0)throw Error("Aceitação SMTP não confirmada.");
}
export async function sendRegistrationTitan(registration:Registration,config:TitanConfig,protocol:string):Promise<void> {
  const transporter=createTransport(titanTransportOptions(config));
  try {
    await sendRegistrationWithTransport(registration,config.user,protocol,transporter);
  } finally {
    transporter.close();
  }
}
