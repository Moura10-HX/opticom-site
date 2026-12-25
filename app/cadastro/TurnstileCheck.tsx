"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./cadastro.module.css";
import type { TurnstileAction } from "@/lib/cadastro/turnstile";

type Widget = {
  ready(callback:()=>void):void;
  render(container:HTMLElement, options:Record<string,unknown>):string;
  remove(id:string):void;
};
declare global { interface Window { turnstile?:Widget } }

let scriptPromise:Promise<Widget>|undefined;
function loadWidget():Promise<Widget> {
  if (scriptPromise) return scriptPromise;
  scriptPromise=new Promise<Widget>((resolve,reject)=>{
    const existing=document.querySelector<HTMLScriptElement>('script[data-opticom-turnstile]');
    const script=existing || document.createElement("script");
    const timer=window.setTimeout(()=>fail(),12000);
    const fail=()=>{window.clearTimeout(timer);script.remove();reject(new Error("Widget indisponível"));};
    const ready=()=>{
      if (!window.turnstile) {fail();return;}
      const api=window.turnstile;
      api.ready(()=>{window.clearTimeout(timer);resolve(api);});
    };
    if (window.turnstile) {ready();return;}
    script.addEventListener("load",ready,{once:true});
    script.addEventListener("error",fail,{once:true});
    if(!existing){
      script.src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      script.async=true; script.defer=true;script.dataset.opticomTurnstile="1";
      document.head.appendChild(script);
    }
  }).catch(error=>{scriptPromise=undefined;throw error;});
  return scriptPromise;
}

export default function TurnstileCheck({siteKey,action,onToken}: {siteKey:string;action:TurnstileAction;onToken:(token:string|null)=>void}) {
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
        sitekey:siteKey,action,theme:"light",language:"pt-br",size:window.matchMedia("(max-width: 540px)").matches?"compact":"normal",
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
  },[siteKey,action,onToken,attempt]);
  return <div className={styles.securityCheck}>
    <p className={styles.securityTitle}>Verificação de segurança</p>
    <div ref={container} />
    <div role="status" aria-live="polite" className={styles.securityStatus}>
      {status==="loading"?"Carregando proteção...":status==="verified"?"Verificação concluída.":status==="retry"?"Não foi possível verificar. Tente novamente.":"Complete a verificação, se solicitada."}
    </div>
    {status==="retry"&&<button type="button" className={styles.outline} onClick={()=>{setStatus("loading");setAttempt(v=>v+1);}}>Tentar verificação novamente</button>}
  </div>;
}
