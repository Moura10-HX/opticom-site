import {demoCnpjs, isValidCnpj, normalizeCnpj} from "@/lib/cadastro/schema";
import {lookupSerpro, mockCompany} from "@/lib/cadastro/serpro";
import {lookupBrasilApi} from "@/lib/cadastro/brasilapi";
import {createHash} from "node:crypto";
import {allowedOrigin, paidQuotaAvailable, previewMode, registrationEnabled, result, smallJson, rateAvailable, releaseReady} from "@/lib/cadastro/server";

import {verifyTurnstile} from "@/lib/cadastro/turnstile";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const preview = previewMode();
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
  if (!releaseReady()) return result({error:"O cadastro ainda não está habilitado."},503);
  if (!rateAvailable("consulta-global",120,3600000)) return result({error:"Limite temporário de consultas. Tente novamente mais tarde."},429);
  const verification=await verifyTurnstile("turnstileToken" in body?body.turnstileToken:null,"cnpj_lookup",request.headers.get("origin"));
  if (verification!=="ok") return result({error:verification==="invalid"?"Confirme novamente a verificação de segurança.":"Verificação de segurança indisponível. Tente novamente mais tarde."},verification==="invalid"?403:503);
  const key=createHash("sha256").update(cnpj).digest("hex");
  if (!rateAvailable("consulta-"+key,5,600000)) return result({error:"Limite temporário de consultas. Tente novamente mais tarde."},429);
  const useSerpro=process.env.OPTICOM_CADASTRO_PROVIDER==="serpro";
  if (useSerpro && (process.env.SERPRO_CONSULTA_ENABLED !== "1" || !process.env.SERPRO_CONSUMER_KEY || !process.env.SERPRO_CONSUMER_SECRET)) return result({error:"A consulta oficial ainda não está configurada."},503);
  if (useSerpro && !paidQuotaAvailable()) return result({error:"Limite temporário de consultas. Tente novamente mais tarde."},429);
  try {
    const company = useSerpro ? await lookupSerpro(cnpj) : await lookupBrasilApi(cnpj);
    if (!company) return result({error:"CNPJ não localizado na base consultada. Confira o número ou complete o cadastro manualmente."},404);
    return result({company, source:useSerpro?"serpro":"brasilapi"});
  } catch {
    return result({error:"Consulta temporariamente indisponível. Você pode preencher os dados manualmente."},503);
  }
}
