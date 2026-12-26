"use client";

import { useLocale, tr, localizeHref } from "@/lib/i18n";

import { useEffect, useState, useRef } from "react";
import { usePathname } from "next/navigation";
import { clearOptionalCookies, isPrivatePath, readPreference, savePreference, STORAGE_KEY } from "./preferences";
import OptionalTracking, { optionalTrackingLoaded } from "./OptionalTracking";
import styles from "./CookieConsent.module.css";

export default function CookieConsent() {
  const pathname = usePathname();
  const locale = useLocale();
  const t = (pt: string, es: string) => tr(locale, pt, es);
  const [ready, setReady] = useState(false);
  const [allowed, setAllowed] = useState(false);
  const [decided, setDecided] = useState(false);
  const [customizing, setCustomizing] = useState(false);
  const [selection, setSelection] = useState(false);
  const [storageNotice, setStorageNotice] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const currentAllowed = useRef(false);

  useEffect(() => {
    const sync = () => {
      const preference = readPreference();
      const permitted = preference?.optional === true;
      if (!permitted) {
        clearOptionalCookies();
        if (currentAllowed.current && optionalTrackingLoaded()) {
          location.reload();
          return;
        }
      }
      currentAllowed.current = permitted;
      setAllowed(permitted);
      setDecided(preference !== null);
      setReady(true);
    };
    const onStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY || event.key === null) sync();
    };
    sync();
    window.addEventListener("storage", onStorage);
    window.addEventListener("pageshow", sync);
    document.addEventListener("visibilitychange", sync);
    const interval = window.setInterval(sync, 60_000);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("pageshow", sync);
      document.removeEventListener("visibilitychange", sync);
      window.clearInterval(interval);
    };
  }, []);

  const showInitial = ready && !decided && !isPrivatePath(pathname);
  const visible = customizing || showInitial;

  function openPreferences() {
    setSelection(allowed);
    setStorageNotice(false);
    setCustomizing(true);
    requestAnimationFrame(() => title.current?.focus());
  }

  function choose(optional: boolean) {
    const recorded = savePreference(optional);
    const permitted = recorded?.optional === true;
    if (!permitted) clearOptionalCookies();
    if (!permitted && optionalTrackingLoaded()) {
      location.reload();
      return;
    }
    currentAllowed.current = permitted;
    setAllowed(permitted);
    setDecided(true);
    setStorageNotice(!recorded);
    setCustomizing(false);
    if (customizing) requestAnimationFrame(() => button.current?.focus({preventScroll:true}));
  }

  function closePreferences() {
    setCustomizing(false);
    requestAnimationFrame(() => button.current?.focus({preventScroll:true}));
  }

  return (
    <>
      <OptionalTracking allowed={ready && allowed} pathname={pathname}/>
      <div className={styles.footer} aria-label={t("Privacidade e cookies", "Privacidad y cookies")}>
        <a href={localizeHref(locale, "/politica-de-cookies")}>{t("Política de cookies", "Política de cookies")}</a>
        <span aria-hidden="true">·</span>
        <button type="button" ref={button} onClick={openPreferences}>{t("Preferências de cookies", "Preferencias de cookies")}</button>
        {storageNotice && <span role="status">{t("As preferências não puderam ser salvas. Cookies opcionais permanecem desativados.", "No se pudieron guardar las preferencias. Las cookies opcionales permanecen desactivadas.")}</span>}
      </div>
      {visible && <section className={styles.banner} aria-labelledby="cookie-consent-heading"
        onKeyDown={event => { if (event.key === "Escape" && customizing) closePreferences(); }}>
        <div className={styles.copy}>
          <h2 id="cookie-consent-heading" ref={title} tabIndex={-1}>{customizing ? t("Suas preferências", "Sus preferencias") : t("Sua privacidade importa", "Su privacidad importa")}</h2>
          <p>{t("Utilizamos cookies essenciais e, com sua autorização, cookies de medição e publicidade. Altere suas preferências a qualquer momento no rodapé.", "Utilizamos cookies esenciales y, con su autorización, cookies de medición y publicidad. Cambie sus preferencias en cualquier momento desde el pie de página.")}</p>
          <a href={localizeHref(locale, "/politica-de-cookies")} className={styles.policy}>{t("Política de cookies", "Política de cookies")}</a>
        </div>
        {customizing && <div className={styles.options}>
          <div className={styles.option}><div><strong>{t("Essenciais", "Esenciales")}</strong><p>{t("Funcionamento, segurança e registro das preferências.", "Funcionamiento, seguridad y registro de preferencias.")}</p></div><span className={styles.always}>{t("Sempre ativos", "Siempre activas")}</span></div>
          <label className={styles.option}><div><strong>{t("Medição e publicidade", "Medición y publicidad")}</strong><p>{t("Meta Pixel e ferramentas configuradas no Google Tag Manager do Vision Tech Day. Ajudam a medir acessos e campanhas, podendo personalizar anúncios.", "Meta Pixel y herramientas configuradas en Google Tag Manager de Vision Tech Day. Ayudan a medir visitas y campañas, y pueden personalizar anuncios.")}</p></div>
            <input type="checkbox" checked={selection} onChange={event => setSelection(event.target.checked)}/>
          </label>
        </div>}
        <div className={styles.actions}>
          <button className={styles.choice} type="button" onClick={() => choose(false)}>{t("Rejeitar opcionais", "Rechazar opcionales")}</button>
          <button className={styles.choice} type="button" onClick={() => choose(true)}>{t("Aceitar todos", "Aceptar todas")}</button>
          {customizing ? <button className={styles.secondary} type="button" onClick={() => choose(selection)}>{t("Salvar preferências", "Guardar preferencias")}</button> :
            <button className={styles.secondary} type="button" onClick={openPreferences}>{t("Personalizar", "Personalizar")}</button>}
          {customizing && decided && <button className={styles.close} type="button" onClick={closePreferences}>{t("Fechar", "Cerrar")}</button>}
        </div>
      </section>}
    </>
  );
}
