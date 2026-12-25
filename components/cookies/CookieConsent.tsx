"use client";

import { useEffect, useState, useRef } from "react";
import { usePathname } from "next/navigation";
import { clearOptionalCookies, isPrivatePath, readPreference, savePreference, STORAGE_KEY } from "./preferences";
import OptionalTracking, { optionalTrackingLoaded } from "./OptionalTracking";
import styles from "./CookieConsent.module.css";

export default function CookieConsent() {
  const pathname = usePathname();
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
      <div className={styles.footer} aria-label="Privacidade e cookies">
        <a href="/politica-de-cookies">Política de cookies</a>
        <span aria-hidden="true">·</span>
        <button type="button" ref={button} onClick={openPreferences}>Preferências de cookies</button>
        {storageNotice && <span role="status">As preferências não puderam ser salvas. Cookies opcionais permanecem desativados.</span>}
      </div>
      {visible && <section className={styles.banner} aria-labelledby="cookie-consent-heading"
        onKeyDown={event => { if (event.key === "Escape" && customizing) closePreferences(); }}>
        <div className={styles.copy}>
          <p className={styles.eyebrow}>PRIVACIDADE E COOKIES</p>
          <h2 id="cookie-consent-heading" ref={title} tabIndex={-1}>{customizing ? "Suas preferências" : "Sua privacidade importa"}</h2>
          <p>Utilizamos recursos essenciais para o funcionamento do site e, com sua autorização, cookies de medição e publicidade. Você pode escolher suas preferências e alterá-las a qualquer momento.</p>
          <a href="/politica-de-cookies" className={styles.policy}>Saiba mais na Política de cookies</a>
        </div>
        {customizing && <div className={styles.options}>
          <div className={styles.option}><div><strong>Essenciais</strong><p>Funcionamento, segurança e registro das preferências.</p></div><span className={styles.always}>Sempre ativos</span></div>
          <label className={styles.option}><div><strong>Medição e publicidade</strong><p>Meta Pixel e ferramentas configuradas no Google Tag Manager do Vision Tech Day. Ajudam a medir acessos e campanhas, podendo personalizar anúncios.</p></div>
            <input type="checkbox" checked={selection} onChange={event => setSelection(event.target.checked)}/>
          </label>
        </div>}
        <div className={styles.actions}>
          <button className={styles.choice} type="button" onClick={() => choose(false)}>Rejeitar opcionais</button>
          <button className={styles.choice} type="button" onClick={() => choose(true)}>Aceitar todos</button>
          {customizing ? <button className={styles.secondary} type="button" onClick={() => choose(selection)}>Salvar preferências</button> :
            <button className={styles.secondary} type="button" onClick={openPreferences}>Personalizar</button>}
          {customizing && decided && <button className={styles.close} type="button" onClick={closePreferences}>Fechar</button>}
        </div>
      </section>}
    </>
  );
}
