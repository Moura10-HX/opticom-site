import {demoCnpjs, normalizeCnpj, parseRegistration} from "@/lib/cadastro/schema";
import {allowedOrigin, previewMode, registrationEnabled, result, smallJson, rateAvailable, releaseReady} from "@/lib/cadastro/server";
import {deliverRegistration,isVerifiedSenderConfigured} from "@/lib/cadastro/mail";
import {Resend} from "resend";
import {createHash} from "node:crypto";

export const runtime="nodejs";
export async function POST(request: Request) {
  const preview=previewMode();
  if (!preview && !registrationEnabled()) return result({error:"Envio de cadastro ainda indisponível."},404);
  if (!allowedOrigin(request)) return result({error:"Origem não permitida."},403);
  const sender=process.env.CADASTRO_FROM_EMAIL;
  const key=process.env.CADASTRO_RESEND_API_KEY;
  if (!preview && (process.env.OPTICOM_CADASTRO_EMAIL_ENABLED!=="1" || !releaseReady() || !key || !isVerifiedSenderConfigured(sender))) return result({error:"Envio de cadastro ainda indisponível."},503);
  let body: unknown;
  try { body = await smallJson(request); } catch { return result({error:"Dados inválidos."},400); }
  const registration = parseRegistration(body);
  if (!registration) return result({error:"Revise o preenchimento dos campos obrigatórios."},400);
  if (preview) {
    if (!demoCnpjs.some(id => id === normalizeCnpj(registration.company.cnpj))) return result({error:"Revise o preenchimento com dados fictícios."},400);
    return result({simulated:true,message:"Simulação concluída. Nenhum cadastro foi gravado ou enviado."});
  }
  const cnpjHash=createHash("sha256").update(normalizeCnpj(registration.company.cnpj)).digest("hex");
  if (!rateAvailable("envio-global",30,3600000) || !rateAvailable("envio-"+cnpjHash,2,3600000)) return result({error:"Limite temporário de envios. Tente novamente mais tarde."},429);
  try {
    const resend=new Resend(key!);
    await deliverRegistration(registration,sender!, (message,options)=>resend.emails.send(message,options));
    return result({success:true,message:"Solicitação encaminhada para análise comercial."});
  } catch {
    // Provider errors can include personal data; never log or return their payloads.
    return result({error:"Não foi possível encaminhar o cadastro agora. Tente novamente mais tarde."},503);
  }
}
