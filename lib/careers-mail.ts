import { CAREERS_PDF_LIMIT, careersAreas, type CareersArea } from "./careers-schema";
import { resendRegistrationConfig, resendSender } from "./cadastro/resend-mail";

export type Candidate={name:string;email:string;whatsapp:string;area:CareersArea;pdf:string};
const names:Record<CareersArea,string>={producao:"Produção e laboratório",comercial:"Comercial e atendimento",administrativo:"Administrativo e suporte",outra:"Outra área"};
const clean=(raw:unknown,max:number)=>typeof raw==="string"&&raw.length<=max&&!/[\x00-\x1f\x7f]/.test(raw)?raw.trim():"";
export function parseCandidate(body:unknown):Candidate|null {
  if(!body||typeof body!=="object"||Array.isArray(body))return null;
  const b=body as Record<string,unknown>;
  const name=clean(b.name,150),email=clean(b.email,254),whatsapp=clean(b.whatsapp,32),area=b.area;
  if(name.length<2||!email||!/^[^\s@,<>]+@[^\s@,<>]+\.[^\s@,<>]+$/.test(email)||!whatsapp||!/^\+?[\d ()-]{8,32}$/.test(whatsapp)||whatsapp.replace(/\D/g,"").length<8||whatsapp.replace(/\D/g,"").length>15||
     typeof area!=="string"||!careersAreas.includes(area as CareersArea)||b.accept!==true)return null;
  // Reject noncanonical Base64, oversized files, and non-PDF signatures.
  // This is format validation, not malware scanning; never render or execute the upload.
  const pdf=b.pdf;
  if(typeof pdf!=="string"||pdf.length<24||pdf.length>4*Math.ceil(CAREERS_PDF_LIMIT/3)||pdf.length%4!==0||!/^[A-Za-z0-9+/]+={0,2}$/.test(pdf))return null;
  const bytes=Buffer.from(pdf,"base64");
  if(bytes.length>CAREERS_PDF_LIMIT||bytes.toString("base64")!==pdf||
     !/^%PDF-(?:1\.[0-7]|2\.0)(?:\r|\n)/.test(bytes.subarray(0,16).toString("latin1"))||
     !/%%EOF[\x00\t\n\r\f ]*$/.test(bytes.subarray(-1024).toString("latin1")))return null;
  return {name,email,whatsapp,area:area as CareersArea,pdf};
}
export function careersDeliveryConfigured(env:NodeJS.ProcessEnv=process.env){return resendRegistrationConfig(env)!==null;}
export function buildCareersMail(candidate:Candidate) {
  // Fixed sender, recipient, subject, filename, MIME type. Candidate data only in
  // the plain text body and attachment, never in headers/URLs or logs.
  return {
    from:"Opticom Carreiras <"+resendSender+">",to:["financeiro@opticom.com.br"],
    subject:"[Trabalhe Conosco] Nova candidatura",
    text:"Nova candidatura recebida pelo site Opticom.\n\nNome: "+candidate.name+"\nE-mail: "+candidate.email+"\nWhatsApp: "+candidate.whatsapp+"\nÁrea de interesse: "+names[candidate.area]+"\n\nCurrículo em PDF anexo. Arquivo externo: verifique-o com a proteção de segurança da organização antes de abrir.",
    attachments:[{filename:"curriculo.pdf",content:candidate.pdf,content_type:"application/pdf"}],
  };
}
export async function sendCareersMail(candidate:Candidate,env:NodeJS.ProcessEnv=process.env,send:typeof fetch=fetch):Promise<boolean>{
 const config=resendRegistrationConfig(env);
 if(!config)return false;
 try{
   const response=await send("https://api.resend.com/emails",{
     method:"POST",headers:{Authorization:"Bearer "+config.apiKey,"Content-Type":"application/json",Accept:"application/json"},
     body:JSON.stringify(buildCareersMail(candidate)),cache:"no-store",redirect:"error",signal:AbortSignal.timeout(15_000),
   });
   if(!response.ok){void response.body?.cancel().catch(()=>{});return false;}
   const data:unknown=await response.json();
   return !!data && typeof data==="object" && "id" in data && typeof data.id==="string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(data.id);
 }catch{return false;}
}
