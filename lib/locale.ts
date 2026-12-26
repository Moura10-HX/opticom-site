export type Locale = "pt-BR" | "es";
export function localeFromPath(path: string): Locale {
  return path === "/es" || path.startsWith("/es/") ? "es" : "pt-BR";
}
export function withoutLocale(path: string): string {
  if (path === "/es") return "/";
  if (path.startsWith("/es/")) return path.slice(3);
  return path;
}
export function localizeHref(locale: Locale, href: string): string {
  if (!href.startsWith("/") || href.startsWith("//") || href.startsWith("/api/") || href.startsWith("/_next/")) return href;
  const path = withoutLocale(href);
  if (locale === "pt-BR") return path;
  return path === "/" ? "/es" : "/es" + path;
}
export function tr(locale: Locale, pt: string, es: string) { return locale === "es" ? es : pt; }
