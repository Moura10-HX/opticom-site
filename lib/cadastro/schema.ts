import type {TransferConsent} from "./consent";
export const demoCnpjs = ["L9J5BYRT000101", "34238864000168"] as const;

export function normalizeCnpj(value: string): string {
  return value.toUpperCase().replace(/[.\/\-\s]/g, "");
}

export function isValidCnpj(value: string): boolean {
  const cnpj = normalizeCnpj(value);
  if (!/^[A-Z0-9]{12}[0-9]{2}$/.test(cnpj) || /^(\d)\1{13}$/.test(cnpj)) return false;
  const digit = (text: string) => {
    const sum = [...text].reverse().reduce((n, character, i) => n + (character.charCodeAt(0) - 48) * (2 + i % 8), 0);
    return sum % 11 < 2 ? 0 : 11 - sum % 11;
  };
  const base = cnpj.slice(0, 12);
  const first = digit(base);
  return cnpj === base + first + digit(base + first);
}

export function formatCnpj(value: string): string {
  const input = value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 14);
  return [input.slice(0, 2), input.slice(2, 5), input.slice(5, 8)].filter(Boolean).join(".")
    + (input.length > 8 ? "/" + input.slice(8, 12) : "")
    + (input.length > 12 ? "-" + input.slice(12) : "");
}

export type Company = {
  cnpj: string; legalName: string; tradeName: string; status: string;
  stateRegistration: string; email: string; phone: string;
  whatsapp: string; cep: string; street: string; number: string; district: string;
  city: string; uf: string; complement: string;
};
export function formatCpf(value: string): string {
  const d=value.replace(/\D/g,"").slice(0,11);
  return [d.slice(0,3),d.slice(3,6),d.slice(6,9)].filter(Boolean).join(".")+(d.length>9?"-"+d.slice(9):"");
}
export function isValidCpf(value:string):boolean {
  if(!/^(?:\d{11}|\d{3}\.\d{3}\.\d{3}-\d{2})$/.test(value))return false;
  const d=value.replace(/\D/g,"");
  if(/^(\d)\1{10}$/.test(d))return false;
  const digit=(base:string)=>{const sum=[...base].reduce((total,n,i)=>total+Number(n)*(base.length+1-i),0);const r=(sum*10)%11;return r===10?0:r;};
  const first=digit(d.slice(0,9));
  return d===d.slice(0,9)+first+digit(d.slice(0,9)+first);
}
export function formatBirthDate(value:string):string {
  const d=value.replace(/\D/g,"").slice(0,8);
  return [d.slice(0,2),d.slice(2,4),d.slice(4,8)].filter(Boolean).join("/");
}
export function isValidBirthDate(value:string):boolean {
  const m=/^(\d{2})\/(\d{2})\/(\d{4})$/.exec(value);
  if(!m)return false;
  const [,dd,mm,yyyy]=m.map(String);const day=Number(dd),month=Number(mm),year=Number(yyyy);
  if(year<1900||month<1||month>12||day<1||day>31)return false;
  const date=new Date(Date.UTC(year,month-1,day));
  return date.getUTCFullYear()===year&&date.getUTCMonth()===month-1&&date.getUTCDate()===day&&date.getTime()<=Date.now();
}
export type Administrator = { name: string; cpf: string; birthDate: string; whatsapp: string; };
export type Reference = { company: string; phone: string; };
export const portfolioOptions = ["Hayamax","Varilux","Zeiss","Hoya","Outros"] as const;
export type PortfolioInterest = typeof portfolioOptions[number];
const validInterests = (value: unknown): value is PortfolioInterest[] => Array.isArray(value) && value.length <= portfolioOptions.length && new Set(value).size === value.length && value.every(item => portfolioOptions.includes(item));
export type Extra = { businessType: string; interested: PortfolioInterest[]; channel: string; origin: string; notes: string; marketing: boolean; acknowledged: boolean; };
export type Registration = { company: Company; administrator: Administrator; references: Reference[]; extra: Extra; transferConsent?: TransferConsent; };
export const emptyCompany: Company = { cnpj: "", legalName: "", tradeName: "", status: "", stateRegistration: "", email: "", phone: "", whatsapp: "", cep: "", street: "", number: "", district: "", city: "", uf: "", complement: "" };
export const emptyAdministrator: Administrator = {name:"",cpf:"",birthDate:"",whatsapp:""};
export const emptyReference: Reference = { company: "", phone: "" };
export const emptyExtra: Extra = { businessType: "", interested: [], channel: "", origin: "", notes: "", marketing: false, acknowledged: false };
const emailOk = (x: string) => /^\S+@[^\s@]+\.[^\s@]+$/.test(x.trim());
const phoneOk = (x: string) => /^\d{10,11}$/.test(x.replace(/[()\s-]/g, ""));
const required = (x: string) => !!x.trim();
export const states = ["AC","AL","AP","AM","BA","CE","DF","ES","GO","MA","MT","MS","MG","PA","PB","PR","PE","PI","RJ","RN","RS","RO","RR","SC","SP","SE","TO"];
export function validateStep(form: Registration, step: number): string | null {
  const c = form.company;
  if (step === 0) {
    if (!isValidCnpj(c.cnpj)) return "Informe um CNPJ válido.";
    if (![c.legalName,c.cep,c.street,c.number,c.district,c.city].every(required) || !states.includes(c.uf)) return "Preencha os campos obrigatórios da empresa e do endereço.";
    if (!/^\d{8}$/.test(c.cep.replace("-", ""))) return "Informe um CEP com oito dígitos.";
    if (!emailOk(c.email)) return "Informe um e-mail comercial válido.";
    if (!required(c.stateRegistration)) return "Informe a inscrição estadual ou digite ISENTO, se aplicável.";
    if (!phoneOk(c.phone)) return "Informe o telefone comercial com DDD.";
    if (!phoneOk(c.whatsapp)) return "Informe um WhatsApp comercial válido com DDD.";
  }
  if (step === 1) {
    const a=form.administrator;
    if (!required(a.name) || a.name.trim().split(/\s+/).length<2) return "Informe o nome completo do sócio administrador.";
    if (!isValidCpf(a.cpf)) return "Informe um CPF válido do sócio administrador.";
    if (!isValidBirthDate(a.birthDate)) return "Informe uma data de nascimento válida (DD/MM/AAAA).";
    if (!phoneOk(a.whatsapp)) return "Informe o WhatsApp do sócio administrador com DDD.";
  }
  if (step === 2 && (form.references.length > 3 || form.references.some(r => !(required(r.company) && phoneOk(r.phone))))) return "Preencha empresa e telefone de cada referência ou remova os registros em branco.";
  if (step === 3) {
    if (!required(form.extra.businessType) || !required(form.extra.channel)) return "Preencha o perfil comercial da sua empresa.";
    if (!validInterests(form.extra.interested)) return "Selecione opções válidas no portfólio.";
    if (!form.extra.acknowledged) return "Confirme o aceite antes de concluir.";
  }
  return null;
}

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);
export function parseRegistration(input: unknown): Registration | null {
  if (!isRecord(input)) return null;
  const { company, administrator, references, extra } = input;
  const validStrings = (obj: unknown, template: Record<string, string>) => isRecord(obj) && Object.keys(template).every(key => typeof obj[key] === "string" && (obj[key] as string).length <= (key === "notes" ? 1500 : 250));
  const { marketing: _marketing, acknowledged: _acknowledged, interested: _interested, ...extraStrings } = emptyExtra;
  void _marketing; void _acknowledged; void _interested;
  if (!validStrings(company, emptyCompany) || !validStrings(administrator, emptyAdministrator) || !Array.isArray(references) || references.length > 3 || !references.every(r => validStrings(r, emptyReference)) || !isRecord(extra) || !validStrings(extra, extraStrings) || !validInterests(extra.interested) || typeof extra.marketing !== "boolean" || typeof extra.acknowledged !== "boolean") return null;
  const pickKnown = <T extends object>(obj: object, template: T) =>
    Object.fromEntries(Object.keys(template).map(key => [key, (obj as Record<string, unknown>)[key]])) as T;
  const registration: Registration = {
    company: pickKnown(company as object, emptyCompany),
    administrator: pickKnown(administrator as object, emptyAdministrator),
    references: references.map(item => pickKnown(item, emptyReference)),
    extra: pickKnown(extra, emptyExtra)
  };
  if ([0,1,2,3].some(step => validateStep(registration, step))) return null;
  return registration;
}
