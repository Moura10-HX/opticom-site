import { createHash } from "node:crypto";

export type TurnstileAction = "cnpj_lookup" | "register_submit" | "contact_submit" | "careers_submit";
const VERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";
const hosts = new Set(["www.opticom.com.br", "opticom.com.br"]);
const TOKEN_TTL = 300_000;
const MAX_TOKEN_LENGTH = 2048;

// The public sitekey may reach the browser. Never return or serialize the secret.
// The vendor's dummy keys are deliberately prohibited in production.
const usableKey = (value: string | undefined) =>
  !!value && /^[A-Za-z0-9_-]{16,256}$/.test(value) && !/^[123]x0{10,}/.test(value);
export function turnstileConfigured() {
  return usableKey(process.env.CADASTRO_TURNSTILE_SITE_KEY) && usableKey(process.env.CADASTRO_TURNSTILE_SECRET_KEY);
}
export function publicTurnstileSiteKey() {
  return turnstileConfigured() ? process.env.CADASTRO_TURNSTILE_SITE_KEY! : null;
}
export function turnstileHostname(origin: string | null) {
  if (!origin) return null;
  try {
    const u = new URL(origin);
    return u.protocol === "https:" && u.origin === origin && hosts.has(u.hostname) && !u.port ? u.hostname : null;
  } catch { return null; }
}

// Siteverify enforces one-time use across instances; also reserve token digests
// locally before the network call to prevent concurrent replay on this process.
const used = new Map<string, number>();
function reserve(token: string) {
  const now = Date.now();
  for (const [key, expiry] of used) if (expiry < now) used.delete(key);
  const digest = createHash("sha256").update(token).digest("hex");
  if (used.has(digest) || used.size >= 5000) return false;
  used.set(digest, now + TOKEN_TTL + 30_000);
  return true;
}

export type Verification = "ok" | "invalid" | "unavailable";
export async function verifyTurnstile(token: unknown, action: TurnstileAction, origin: string | null): Promise<Verification> {
  if (!turnstileConfigured()) return "unavailable";
  const host = turnstileHostname(origin);
  if (!host || typeof token !== "string" || token.length < 1 || token.length > MAX_TOKEN_LENGTH || !/^[\x21-\x7e]+$/.test(token) || !reserve(token)) return "invalid";
  try {
    const response = await fetch(VERIFY_URL, {
      method: "POST",
      headers: {"Content-Type": "application/x-www-form-urlencoded", Accept:"application/json"},
      body: new URLSearchParams({secret:process.env.CADASTRO_TURNSTILE_SECRET_KEY!,response:token}),
      signal: AbortSignal.timeout(8000),
      redirect: "error",
      cache: "no-store",
    });
    if (!response.ok) return "unavailable";
    const payload:unknown = await response.json();
    if (!payload || typeof payload !== "object" || Array.isArray(payload)) return "unavailable";
    const data = payload as Record<string,unknown>;
    if (data.success === false) return Array.isArray(data["error-codes"]) && data["error-codes"].some(code=>["internal-error","missing-input-secret","invalid-input-secret"].includes(String(code))) ? "unavailable" : "invalid";
    if (data.success !== true) return "unavailable";
    const issued = typeof data.challenge_ts === "string" ? Date.parse(data.challenge_ts) : NaN;
    const age = Date.now() - issued;
    if (data.hostname !== host || data.action !== action || !Number.isFinite(age) || age < -30_000 || age > TOKEN_TTL) return "invalid";
    return "ok";
  } catch {
    // Do not log the token, secret, provider response, or request identifiers.
    return "unavailable";
  }
}
