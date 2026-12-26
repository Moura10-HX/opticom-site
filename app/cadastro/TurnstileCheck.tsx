"use client";
import { useLocale, t, localizeHref, LocalizedLink } from "@/lib/i18n";


import { useEffect, useRef, useState } from "react";
import styles from "./cadastro.module.css";
import type { TurnstileAction } from "@/lib/cadastro/turnstile";

type Widget = {
  render(container:HTMLElement, options:Record<string,unknown>):string;
  remove(id:string):void;
};
declare global {
  interface Window {
    turnstile?:Widget;
    opticomTurnstileLoaded?:()=>void;
  }
}

let scriptPromise:Promise<Widget>|undefined;
function loadWidget():Promise<Widget> {
  if (scriptPromise) return scriptPromise;
  scriptPromise=new Promise<Widget>((resolve,reject)=>{
    // Async/defer scripts must use Turnstile's documented onload callback,
    // not turnstile.ready(), which can throw while its bootstrap is active.
    const script=document.createElement("script");
    let settled=false;
    const cleanup=()=>{
      window.clearTimeout(timer);
      delete window.opticomTurnstileLoaded;
      script.removeEventListener("error",fail);
    };
    const fail=()=>{
      if(settled)return;
      settled=true;cleanup();script.remove();
      reject(new Error("Widget indisponível"));
    };
    const timer=window.setTimeout(fail,12000);
    window.opticomTurnstileLoaded=()=>{
      if(settled)return;
      const api=window.turnstile;
      if(!api||typeof api.render!=="function"||typeof api.remove!=="function"){fail();return;}
      settled=true;cleanup();resolve(api);
    };
    script.addEventListener("error",fail,{once:true});
    script.src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=opticomTurnstileLoaded";
    script.async=true;script.defer=true;script.dataset.opticomTurnstile="1";
    document.head.appendChild(script);
  }).catch(error=>{scriptPromise=undefined;throw error;});
  return scriptPromise;
}

export default function TurnstileCheck({siteKey,action,onToken}: {siteKey:string;action:TurnstileAction;onToken:(token:string|null)=>void}) {
  const locale = useLocale();

  const container=useRef<HTMLDivElement>(null);
  const [attempt,setAttempt]=useState(0);
  const [status,setStatus]=useState<"loading"|"ready"|"verified"|"retry">("loading");
  useEffect(()=>{
    let active=true;
    let id:string|undefined;
    let widget:Widget|undefined;
    const clear=()=>{if(active)onToken(null);};
    const failed=()=>{if(active){clear();setStatus("retry");}return true;};
    loadWidget().then(api=>{
      if(!active||!container.current)return;
      widget=api;
      setStatus("ready");
      id=api.render(container.current,{
        sitekey:siteKey,action,theme:"light",language:locale==="es"?"es":"pt-br",size:window.matchMedia("(max-width: 540px)").matches?"compact":"normal",
        appearance:"always",execution:"render","response-field":false,
        retry:"never","refresh-expired":"auto","refresh-timeout":"auto",
        callback:(token:string)=>{if(active){onToken(token);setStatus("verified");}},
        "expired-callback":()=>{if(active){clear();setStatus("ready");}},
        "error-callback":failed,
        "timeout-callback":failed,
        "unsupported-callback":failed
      });
    }).catch(failed);
    return()=>{active=false;onToken(null);if(id&&widget)widget.remove(id);};
  },[siteKey,action,onToken,attempt,locale]);
  return <div className={styles.securityCheck}>
    <p className={styles.securityTitle}>{t(locale,"Verificação de segurança")}</p>
    <div ref={container} />
    <div role="status" aria-live="polite" className={styles.securityStatus}>
      {status==="loading"?t(locale,"Carregando proteção..."):status==="verified"?t(locale,"Verificação concluída."):status==="retry"?t(locale,"Não foi possível verificar. Tente novamente."):t(locale,"Complete a verificação, se solicitada.")}
    </div>
    {status==="retry"&&<button type="button" className={styles.outline} onClick={()=>{setStatus("loading");setAttempt(v=>v+1);}}>{t(locale,"Tentar verificação novamente")}</button>}
  </div>;
}
