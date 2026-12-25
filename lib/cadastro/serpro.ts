import type {Company} from "./schema";
import {emptyCompany, normalizeCnpj} from "./schema";

const GATEWAY = "https://gateway.apiserpro.serpro.gov.br";
type Json = Record<string, unknown>;
const object = (x: unknown): Json => x !== null && typeof x === "object" && !Array.isArray(x) ? x as Json : {};
const str = (x: unknown): string => typeof x === "string" || typeof x === "number" ? String(x).trim() : "";
const pick = (o: Json, ...keys: string[]) => keys.map(k => o[k]).find(x => x !== null && x !== undefined);
const description = (x: unknown) => typeof x === "string" ? x : str(pick(object(x), "descricao", "codigo"));
export function mapSerpro(payload: unknown, expectedCnpj: string): Company {
  const o = object(payload);
  const addr = object(o.endereco);
  const status = object(pick(o, "situacaoCadastral", "situacao_cadastral"));
  const code = str(status.codigo);
  const statusNames: Record<string, string> = { "1":"Nula", "2":"Ativa", "3":"Suspensa", "4":"Inapta", "5":"Ativa não regular", "8":"Baixada" };
  const legalName = str(pick(o, "nomeEmpresarial", "nome_empresarial"));
  if (normalizeCnpj(str(o.ni)) !== expectedCnpj || !legalName) throw new Error("Resposta Serpro não reconhecida");
  const phones = pick(o, "telefone", "telefones");
  const p = object(Array.isArray(phones) ? phones[0] : phones);
  return {
    ...emptyCompany, cnpj: expectedCnpj,
    legalName, tradeName: str(pick(o, "nomeFantasia", "nome_fantasia")),
    status: statusNames[String(Number(code))] || str(status.motivo) || code,
    email: str(pick(o, "correioEletronico", "correio_eletronico")),
    phone: [str(p.ddd).replace(/^0+/, ""), str(p.numero)].filter(Boolean).join(""),
    cep: str(addr.cep), street: [str(pick(addr, "tipoLogradouro", "tipo_logradouro")), str(addr.logradouro)].filter(Boolean).join(" "),
    number: str(addr.numero), district: str(addr.bairro), city: description(addr.municipio),
    uf: str(addr.uf), complement: str(addr.complemento),
  };
}

export function mockCompany(cnpj: string): Company {
  return {...emptyCompany, cnpj, legalName: "ÓTICA DEMONSTRAÇÃO LTDA (FICTÍCIA)", tradeName: "Ótica Exemplo", status: "Ativa (simulada)", cep: "86000000", street: "Rua Exemplo", number: "100", district: "Centro", city: "Londrina", uf: "PR", email: "contato@example.invalid", phone: "43900000000" };
}

let token: { access: string; expires: number } | undefined;
let tokenPromise: Promise<string> | undefined;
async function getToken(): Promise<string> {
  if (token && token.expires > Date.now()) return token.access;
  if (tokenPromise) return tokenPromise;
  const key = process.env.SERPRO_CONSUMER_KEY;
  const secret = process.env.SERPRO_CONSUMER_SECRET;
  if (!key || !secret) throw new Error("Credenciais Serpro ausentes");
  tokenPromise = (async () => {
    const response = await fetch(GATEWAY + "/token", {
      method: "POST", cache: "no-store", signal: AbortSignal.timeout(10000),
      headers: {Authorization: "Basic " + Buffer.from(key + ":" + secret).toString("base64"), "Content-Type": "application/x-www-form-urlencoded"},
      body: "grant_type=client_credentials"
    });
    if (!response.ok) throw new Error("Falha de autenticação Serpro");
    const json = await response.json();
    if (typeof json.access_token !== "string") throw new Error("Token inválido");
    token = { access: json.access_token, expires: Date.now() + Math.max(0, (Number(json.expires_in) || 3600) - 60) * 1000 };
    return token.access;
  })();
  try { return await tokenPromise; } finally { tokenPromise = undefined; }
}
export async function lookupSerpro(cnpj: string): Promise<Company | null> {
  const request = async () => fetch(GATEWAY + "/consulta-cnpj-df/v2/basica/" + encodeURIComponent(cnpj), {
    headers: {Authorization: "Bearer " + await getToken(), Accept: "application/json"},
    cache: "no-store", signal: AbortSignal.timeout(10000)
  });
  let response = await request();
  if (response.status === 401) { token = undefined; response = await request(); }
  if (response.status === 404) return null;
  if (!response.ok) throw new Error("Consulta Serpro indisponível");
  return mapSerpro(await response.json(), cnpj);
}
