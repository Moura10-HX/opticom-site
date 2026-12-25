import {demoCnpjs, normalizeCnpj, parseRegistration} from "@/lib/cadastro/schema";
import {allowedOrigin, previewMode, registrationEnabled, result, smallJson, rateAvailable, releaseReady} from "@/lib/cadastro/server";
import {verifyTurnstile} from "@/lib/cadastro/turnstile";

export const runtime="nodejs";
export async function POST(request: Request) {
  const preview=previewMode();
  if (!preview && !registrationEnabled()) return result({error:"Envio de cadastro ainda indisponível."},404);
  if (!allowedOrigin(request)) return result({error:"Origem não permitida."},403);
  if (!preview && !releaseReady()) return result({error:"Envio de cadastro ainda indisponível."},503);
  let body: unknown;
  try { body = await smallJson(request); } catch { return result({error:"Dados inválidos."},400); }
  if (preview) {
    const registration = parseRegistration(body);
    if (!registration || !demoCnpjs.some(id => id === normalizeCnpj(registration.company.cnpj))) return result({error:"Revise o preenchimento com dados fictícios."},400);
    return result({simulated:true,message:"Simulação concluída. Nenhum cadastro foi gravado ou enviado."});
  }

  // Integration point for the future restricted portal. The real endpoint may
  // validate only the challenge; it never parses, persists, logs, or emails
  // registration fields until the protected-storage service exists.
  const obj=body && typeof body==="object" && !Array.isArray(body) ? body as Record<string,unknown> : {};
  if (!rateAvailable("envio-global",30,3600000)) return result({error:"Limite temporário de envios. Tente novamente mais tarde."},429);
  const verification=await verifyTurnstile(obj.turnstileToken,"register_submit",request.headers.get("origin"));
  if (verification!=="ok") return result({error:verification==="invalid"?"Confirme novamente a verificação de segurança.":"Verificação de segurança indisponível. Tente novamente mais tarde."},verification==="invalid"?403:503);

  // INTENTIONALLY fail closed, independent of all environment flags and email
  // keys: there is no real submission service in this release.
  return result({error:"Envio de cadastro ainda indisponível."},503);
}
