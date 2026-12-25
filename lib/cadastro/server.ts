import {globalRateConfigured} from "./global-rate";
export function previewMode() { return process.env.OPTICOM_CADASTRO_PREVIEW === "1"; }
// Explicit master switch and independent, confirmed safeguards. No preview or
// alternative provider can open the real registration.
export function registrationEnabled() {
  return !previewMode() && process.env.OPTICOM_CADASTRO_ENABLED==="1" &&
    process.env.CADASTRO_EMAIL_PROVIDER==="resend" &&
    process.env.CADASTRO_TRANSFER_CONSENT_APPROVED==="1" && releaseReady();
}
const localHost = (value:string|null) => value!==null && /^(?:localhost|127\.0\.0\.1)(?::\d+)?$/.test(value);
export function previewForHost(host:string|null,forwardedHost:string|null):boolean {
  return previewMode() && localHost(host) && (forwardedHost===null || localHost(forwardedHost));
}
export function previewRequest(request:Request) {
  return previewForHost(request.headers.get("host")||new URL(request.url).host,request.headers.get("x-forwarded-host"));
}
export function result(body: object, status = 200) { return Response.json(body, {status, headers: {"Cache-Control":"private, no-store, max-age=0","Pragma":"no-cache","X-Robots-Tag":"noindex, nofollow","Referrer-Policy":"no-referrer","X-Content-Type-Options":"nosniff"}}); }
export async function smallJson(request: Request, max = 20000): Promise<unknown> {
  if (!/^application\/json(?:\s*;|$)/i.test(request.headers.get("content-type") || "")) throw new Error("Conteúdo inválido");
  const declared=request.headers.get("content-length");
  if (declared!==null && (!/^\d+$/.test(declared) || Number(declared)>max)) throw new Error("Conteúdo muito grande");
  if (!request.body) throw new Error("Conteúdo inválido");
  const reader=request.body.getReader();
  const chunks:Uint8Array[]=[];
  let length=0;
  try {
    while (true) {
      const {done,value}=await reader.read();
      if (done) break;
      length+=value.byteLength;
      if (length>max) { void reader.cancel().catch(()=>{}); throw new Error("Conteúdo muito grande"); }
      chunks.push(value);
    }
  } finally { reader.releaseLock(); }
  const bytes=new Uint8Array(length);
  let offset=0;
  for (const chunk of chunks) { bytes.set(chunk,offset); offset+=chunk.byteLength; }
  return JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(bytes));
}
export function allowedOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (previewRequest(request)) return origin !== null && /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin);
  if (origin && ["https://www.opticom.com.br","https://opticom.com.br"].includes(origin)) return !previewMode();
  return false;
}
// In-process cap is a secondary guard. Edge/API gateway limits are mandatory before going live.
let windowStart = Date.now();
let count = 0;
export function paidQuotaAvailable() {
  const cap = Number(process.env.SERPRO_CNPJ_MAX_LOOKUPS_PER_HOUR);
  if (!Number.isInteger(cap) || cap < 1 || cap > 1000) return false;
  if (Date.now() - windowStart > 3600000) { windowStart = Date.now(); count = 0; }
  if (count >= cap) return false;
  count++;
  return true;
}

// Bounded local per-route budget with non-personal constant keys only.
// Distributed edge protection is mandatory before opening the public form.
const buckets = new Map<string,{expires:number;count:number}>();
export function rateAvailable(key: string, limit:number, periodMs:number) {
  const now=Date.now();
  if (buckets.size >= 2000) {
    for (const [k,v] of buckets) if (now>=v.expires) buckets.delete(k);
    if (buckets.size>=2000 && !buckets.has(key)) return false;
  }
  let bucket=buckets.get(key);
  if (!bucket || now>=bucket.expires) { bucket={expires:now+periodMs,count:0};buckets.set(key,bucket); }
  if (bucket.count>=limit) return false;
  bucket.count++;
  return true;
}
export function releaseReady() {
  return process.env.OPTICOM_CADASTRO_PRIVACY_APPROVED==="1" && process.env.OPTICOM_CADASTRO_EDGE_RATE_LIMIT_READY==="1" && globalRateConfigured();
}

// Additional independent release gates. These never override registrationEnabled().
export function smtpReleaseReady() {
  return releaseReady() && process.env.CADASTRO_TITAN_PROVIDER_APPROVED==="1" && process.env.CADASTRO_FINANCE_MAILBOX_PROTECTED==="1" && process.env.CADASTRO_INTERNATIONAL_TRANSFER_APPROVED==="1";
}
