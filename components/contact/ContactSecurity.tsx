"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./ContactSecurity.module.css";

type Widget = {
  render(container:HTMLElement,options:Record<string,unknown>):string;
  remove(id:string):void;
};
type BrowserWindow = Window & {
  turnstile?: Widget;
  opticomContactTurnstileLoaded?:()=>void;
};
let scriptPromise: Promise<Widget>|undefined;
function loadWidget(): Promise<Widget> {
  const win=window as BrowserWindow;
  const available=win.turnstile;
  if(scriptPromise)return scriptPromise;
  if(available&&typeof available.render==="function"&&typeof available.remove==="function")return Promise.resolve(available);
  scriptPromise=new Promise<Widget>((resolve,reject)=>{
    const script=document.createElement("script");
    let settled=false;
    const cleanup=()=>{window.clearTimeout(timer);delete win.opticomContactTurnstileLoaded;script.removeEventListener("error",fail);};
    const fail=()=>{if(settled)return;settled=true;cleanup();script.remove();reject(new Error("Widget indisponível"));};
    const timer=window.setTimeout(fail,12000);
    win.opticomContactTurnstileLoaded=()=>{
      const api=win.turnstile;
      if(settled)return;
      if(!api||typeof api.render!=="function"||typeof api.remove!=="function"){fail();return;}
      settled=true;cleanup();resolve(api);
    };
    script.async=true;script.defer=true;
    script.src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=opticomContactTurnstileLoaded";
    script.addEventListener("error",fail,{once:true});
    document.head.appendChild(script);
  }).catch(error=>{scriptPromise=undefined;throw error;});
  return scriptPromise;
}
const messages={
  "pt-BR": {
    loading:"Verificando a segurança do formulário…",
    verified:"Verificação de segurança concluída.",
    ready:"Conclua a verificação de segurança, se solicitada.",
    retry:"Não foi possível verificar a segurança. Tente novamente.",
    unavailable:"A verificação de segurança está indisponível. Você pode falar conosco pelo telefone.",
    retryButton:"Tentar novamente",
    call:"Ligar para a Opticom",
  },
  es:{
    loading:"Verificando la seguridad del formulario…",
    verified:"Verificación de seguridad completada.",
    ready:"Completa la verificación de seguridad si se solicita.",
    retry:"No se pudo verificar la seguridad. Inténtalo de nuevo.",
    unavailable:"La verificación de seguridad no está disponible. Puedes comunicarte con nosotros por teléfono.",
    retryButton:"Intentar de nuevo",
    call:"Llamar a Opticom",
  },
} as const;
export default function ContactSecurity({siteKey,lang="pt-BR",onToken,resetKey}:{
  siteKey:string|null;
  lang?:"pt-BR"|"pt"|"es";
  onToken:(token:string|null)=>void;
  resetKey:number;
}){
  const container=useRef<HTMLDivElement>(null);
  const callback=useRef(onToken);
  useEffect(()=>{callback.current=onToken;},[onToken]);
  const [attempt,setAttempt]=useState(0);
  const [status,setStatus]=useState<"loading"|"ready"|"verified"|"retry">("loading");
  useEffect(()=>{
    let active=true;
    let id:string|undefined;
    let widget:Widget|undefined;
    callback.current(null);
    if(!siteKey)return;
    setStatus("loading");
    const clear=()=>{if(active)callback.current(null);};
    const failed=()=>{if(active){clear();setStatus("retry");}return true;};
    loadWidget().then(api=>{
      if(!active||!container.current)return;
      widget=api;
      setStatus("ready");
      id=api.render(container.current,{
        sitekey:siteKey,action:"contact_submit",theme:"light",language:lang==="es"?"es":"pt-br",
        size:window.matchMedia("(max-width: 540px)").matches?"compact":"normal",
        appearance:"interaction-only",execution:"render","response-field":false,
        retry:"never","refresh-expired":"auto","refresh-timeout":"auto",
        callback:(token:string)=>{if(active){callback.current(token);setStatus("verified");}},
        "expired-callback":()=>{if(active){clear();setStatus("ready");}},
        "error-callback":failed,"timeout-callback":failed,"unsupported-callback":failed,
      });
    }).catch(failed);
    return()=>{active=false;callback.current(null);if(id&&widget)widget.remove(id);};
  },[siteKey,lang,resetKey,attempt]);
  const message=messages[lang==="es"?"es":"pt-BR"];
  return <div className={styles.security}>
    <div ref={container} />
    <p role="status" aria-live="polite" className={styles.status}>{siteKey?message[status]:message.unavailable}</p>
    {siteKey&&status==="retry"&&<button type="button" className={styles.retry} onClick={()=>{setStatus("loading");setAttempt(v=>v+1);}}>{message.retryButton}</button>}
    {(!siteKey||status==="retry")&&<a className={styles.call} href="tel:+554333250600">{message.call}</a>}
  </div>;
}
