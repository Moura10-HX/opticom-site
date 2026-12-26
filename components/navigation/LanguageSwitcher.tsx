"use client";
import { usePathname } from "next/navigation";
import { useLocale, localizeHref, tr } from "@/lib/i18n";
import { useEffect, useState } from "react";
import styles from "./LanguageSwitcher.module.css";

export default function LanguageSwitcher() {
  const locale = useLocale();
  const pathname = usePathname();
  const [hash,setHash] = useState("");
  useEffect(() => {
    const update = () => setHash(window.location.hash);
    update();
    window.addEventListener("hashchange", update);
    return () => window.removeEventListener("hashchange", update);
  }, [pathname]);
  return <nav className={styles.switcher+(/^(?:\/es)?\/(?:trabalhe-conosco|missao-visao-valores)\/?$/.test(pathname)? " "+styles.careers:"")} aria-label={tr(locale,"Idioma do site","Idioma del sitio")}>
    <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 0 0 18M12 3a14 14 0 0 1 0 18"/></svg>
    <a lang="pt-BR" hrefLang="pt-BR" href={localizeHref("pt-BR",pathname)+hash} aria-label="Português (Brasil)" aria-current={locale==="pt-BR"?"true":undefined}>PT</a>
    <span aria-hidden="true">/</span>
    <a lang="es" hrefLang="es" href={localizeHref("es",pathname)+hash} aria-label="Español" aria-current={locale==="es"?"true":undefined}>ES</a>
  </nav>;
}
