export const STORAGE_KEY = "opticom-cookie-preferences-v1";
export const PREFERENCE_LIFETIME = 180 * 24 * 60 * 60 * 1000;
export type Preference = { version: 1; optional: boolean; expires: number };

export function readPreference(): Preference | null {
  try {
    const value = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null");
    if (value?.version === 1 && typeof value.optional === "boolean" &&
        Number.isFinite(value.expires) && value.expires > Date.now()) return value;
  } catch { /* Storage may be blocked. Default to no tracking. */ }
  return null;
}

export function savePreference(optional: boolean): Preference | null {
  const preference: Preference = { version: 1, optional, expires: Date.now() + PREFERENCE_LIFETIME };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(preference));
    return preference;
  } catch { return null; }
}

export function clearOptionalCookies() {
  // Only known analytics/advertising identifiers, never essential security cookies.
  const names = document.cookie.split(";").map(value => value.split("=")[0].trim())
    .filter(name => /^(?:_fbp|_fbc|_ga(?:_.+)?|_gid|_gat(?:_.+)?|_gcl_.+|_gac_.+|_dc_gtm_.+|_hj.+|_clck|_clsk)$/.test(name));
  const domains = new Set(["", location.hostname]);
  if (location.hostname === "opticom.com.br" || location.hostname.endsWith(".opticom.com.br")) domains.add("opticom.com.br");
  const parts = location.pathname.split("/").filter(Boolean);
  const paths = ["/", ...parts.flatMap((_, index) => {
    const path = "/" + parts.slice(0, index + 1).join("/");
    return [path, path + "/"];
  })];
  for (const name of names) for (const domain of domains) for (const path of paths) {
    document.cookie = `${name}=; Max-Age=0; path=${path}${domain ? "; domain=" + domain : ""}`;
  }
}

export function stripLocalePrefix(path: string) {
  return path === "/es" ? "/" : path.startsWith("/es/") ? path.slice(3) : path;
}

export function isPrivatePath(path: string) {
  path = stripLocalePrefix(path);
  return path === "/cadastro" || path.startsWith("/cadastro/") ||
    path === "/contato" || path.startsWith("/contato/") ||
    path === "/trabalhe-conosco" || path.startsWith("/trabalhe-conosco/") ||
    path === "/politica-de-cookies";
}
