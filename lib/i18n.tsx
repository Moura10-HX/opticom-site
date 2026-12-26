"use client";
import { usePathname } from "next/navigation";
import NextLink from "next/link";
import type { ComponentProps } from "react";
import { localeFromPath, localizeHref, withoutLocale } from "./locale";
import { spanish } from "./spanish";
export { localizeHref, tr } from "./locale";
export type { Locale } from "./locale";
export function useLocale(){ return localeFromPath(usePathname() || "/"); }
export function t(locale: "pt-BR" | "es", message: string) {
  if (locale === "pt-BR" || !message) return message;
  const key = message.trim().replace(/\s+/g, " ");
  const text = Object.prototype.hasOwnProperty.call(spanish, key) ? spanish[key] : key;
  return message.replace(message.trim(), text);
}
export function LocalizedLink(props: ComponentProps<typeof NextLink>) {
  const locale = useLocale();
  const pathname = usePathname() || "/";
  const href = typeof props.href === "string" ? localizeHref(locale,props.href) : props.href;
  const sensitive = (path: string) => /^\/(cadastro|contato)(?:[/?#]|$)/.test(withoutLocale(path));
  if (typeof href === "string" && (sensitive(pathname) || sensitive(href))) {
    const {href: original, prefetch, replace, scroll, shallow, locale: linkLocale, legacyBehavior, passHref, onNavigate, ...anchorProps} = props;
    return <a {...anchorProps} href={href}/>;
  }
  return <NextLink {...props} href={href}/>;
}
