import type {Company} from "./schema";
import {emptyCompany,normalizeCnpj} from "./schema";

const str = (x:unknown) => typeof x==="string" || typeof x==="number" ? String(x).trim() : "";
export function mapBrasilApi(payload:unknown,expectedCnpj:string):Company {
  if (!payload || typeof payload!=="object" || Array.isArray(payload)) throw new Error("Resposta inválida");
  const o=payload as Record<string,unknown>;
  const legalName=str(o.razao_social);
  if (!legalName || normalizeCnpj(str(o.cnpj))!==expectedCnpj) throw new Error("Resposta BrasilAPI não reconhecida");
  const phone = str(o.ddd_telefone_1).replace(/\D/g,"");
  return {
    ...emptyCompany,cnpj:expectedCnpj,legalName,tradeName:str(o.nome_fantasia),
    status:str(o.descricao_situacao_cadastral),
    email:str(o.email),phone:phone.length===10||phone.length===11?phone:"",
    cep:str(o.cep),street:[str(o.descricao_tipo_de_logradouro),str(o.logradouro)].filter(Boolean).join(" "),
    number:str(o.numero),district:str(o.bairro),city:str(o.municipio),uf:str(o.uf),complement:str(o.complemento)
  };
}
export async function lookupBrasilApi(cnpj:string):Promise<Company|null> {
  const response=await fetch("https://brasilapi.com.br/api/cnpj/v1/"+encodeURIComponent(cnpj), {
    headers:{Accept:"application/json","User-Agent":"Opticom-Cadastro/1.0 (+https://www.opticom.com.br/cadastro)"},
    cache:"no-store",redirect:"error",signal:AbortSignal.timeout(8000)
  });
  if (response.status===404) return null;
  if (!response.ok) throw new Error("BrasilAPI indisponível");
  return mapBrasilApi(await response.json(),cnpj);
}
