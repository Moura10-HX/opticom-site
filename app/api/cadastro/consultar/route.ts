import {demoCnpjs, isValidCnpj, normalizeCnpj} from "@/lib/cadastro/schema";
import {mockCompany} from "@/lib/cadastro/serpro";
import {lookupBrasilApi} from "@/lib/cadastro/brasilapi";
import {allowedOrigin, previewRequest, registrationEnabled, result, smallJson, rateAvailable} from "@/lib/cadastro/server";

import {parseTransferConsent} from "@/lib/cadastro/consent";
import {verifyTurnstile} from "@/lib/cadastro/turnstile";
import {configuredDelivery} from "@/lib/cadastro/delivery";
import {takeGlobalRate} from "@/lib/cadastro/global-rate";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const preview = previewRequest(request);
  if (!preview && !registrationEnabled()) return result({error:"Cadastro indisponível."},404);
  if (!allowedOrigin(request)) return result({error:"Origem não permitida."},403);
  let body: unknown;
  try { body = await smallJson(request, 2400); } catch { return result({error:"Dados inválidos."},400); }
  if (!body || typeof body !== "object" || !("cnpj" in body) || typeof body.cnpj !== "string" || !isValidCnpj(body.cnpj)) return result({error:"CNPJ inválido."},400);
  const cnpj = normalizeCnpj(body.cnpj);
  if (preview) {
    if (!demoCnpjs.some(id => id === cnpj)) return result({error:"A prévia aceita somente os CNPJs fictícios indicados na tela."},404);
    return result({company:mockCompany(cnpj), source:"demo"});
  }
  if (!parseTransferConsent("transferConsent" in body?body.transferConsent:null)) return result({error:"Confirme o aceite de transferência antes de consultar."},400);
  if (!configuredDelivery()) return result({error:"O cadastro ainda não está habilitado."},503);
  if (!rateAvailable("consulta-global",120,3600000)) return result({error:"Limite temporário de consultas. Tente novamente mais tarde."},429);
  const verification=await verifyTurnstile("turnstileToken" in body?body.turnstileToken:null,"cnpj_lookup",request.headers.get("origin"));
  if (verification!=="ok") return result({error:verification==="invalid"?"Confirme novamente a verificação de segurança.":"Verificação de segurança indisponível. Tente novamente mais tarde."},verification==="invalid"?403:503);
  const global=await takeGlobalRate("consultar");
  if(global!=="allowed")return result({error:global==="limited"?"Limite temporário de consultas. Tente novamente mais tarde.":"Verificação de segurança temporariamente indisponível. Tente novamente mais tarde."},global==="limited"?429:503);
  try {
    const company=await lookupBrasilApi(cnpj);
    if (!company) return result({error:"CNPJ não localizado na base consultada. Confira o número ou complete o cadastro manualmente."},404);
    return result({company, source:"brasilapi"});
  } catch {
    return result({error:"Consulta temporariamente indisponível. Você pode preencher os dados manualmente."},503);
  }
}
