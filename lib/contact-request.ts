import { parseContact, sendContactEmail } from "./contact-mail";
import { rateAvailable, smallJson } from "./cadastro/server";
import { turnstileHostname, verifyTurnstile, type Verification } from "./cadastro/turnstile";

// The endpoint accepts at most 64 KiB UTF-8 (normal 10k-character messages fit).
export const CONTACT_BODY_LIMIT = 64 * 1024;
type Contact = NonNullable<ReturnType<typeof parseContact>>;
type Dependencies = {
  verify: (token: unknown, origin: string) => Promise<Verification>;
  allowVerification: () => boolean;
  allowDelivery: () => boolean;
  send: (contact:Contact) => Promise<string|null>;
};
const production: Dependencies = {
  verify:(token,origin)=>verifyTurnstile(token,"contact_submit",origin),
  // Separate constant, process-local counters. No client-supplied IP, email,
  // token, PII or unverified proxy header is stored as a rate-limit identity.
  // Reject flood traffic before making a network verification call.
  allowVerification:()=>rateAvailable("contact-verify",60,60_000),
  allowDelivery:()=>rateAvailable("contact-send-minute",5,60_000)&&rateAvailable("contact-send-hour",30,3_600_000),
  send:sendContactEmail,
};
function reply(status:number,code:string,message:string) {
  const headers: Record<string,string> = {
    "Cache-Control":"private, no-store, max-age=0",
    "Pragma":"no-cache",
    "X-Content-Type-Options":"nosniff",
    "Referrer-Policy":"no-referrer"
  };
  if(status===429)headers["Retry-After"]="60";
  return Response.json({success:status===200,code,message},{status,headers});
}
export async function handleContactRequest(request:Request,deps:Dependencies=production):Promise<Response>{
  const origin=request.headers.get("origin");
  if(!origin||!turnstileHostname(origin))return reply(403,"origin","Origem não permitida.");
  let body:unknown;
  try {body=await smallJson(request,CONTACT_BODY_LIMIT);}
  catch {return reply(400,"invalid","Revise os dados da mensagem.");}
  const contact=parseContact(body);
  if(!contact)return reply(400,"invalid","Preencha todos os campos obrigatórios.");
  if(!deps.allowVerification())return reply(429,"limited","Limite temporário de mensagens. Tente novamente mais tarde.");
  try{
    // Every live submission MUST have a single-use, valid token issued for
    // this origin/hostname and the distinct contact_submit action.
    const token=(body as Record<string,unknown>).turnstileToken;
    const verification=await deps.verify(token,origin);
    if(verification!=="ok")return verification==="invalid"
      ?reply(403,"security_invalid","Confirme novamente a verificação de segurança.")
      :reply(503,"security_unavailable","Verificação de segurança indisponível. Tente novamente mais tarde.");
    if(!deps.allowDelivery())return reply(429,"limited","Limite temporário de mensagens. Tente novamente mais tarde.");
    const id=await deps.send(contact);
    if(!id)return reply(503,"delivery","Não foi possível confirmar o envio da mensagem. Entre em contato com a Opticom.");
    // Neither provider message IDs nor provider errors are returned or logged.
    return reply(200,"sent","Mensagem enviada com sucesso.");
  }catch{
    return reply(503,"delivery","Não foi possível confirmar o envio da mensagem. Entre em contato com a Opticom.");
  }
}
