"use client";
import {useEffect,useRef} from "react";
import mountPortal from "./portal-client.mjs";
import "./portal.css";
/* eslint-disable @next/next/no-img-element */
export default function PortalPage(){
 const root=useRef<HTMLDivElement>(null);
 useEffect(()=>{if(root.current)return mountPortal(root.current);},[]);
 return <div ref={root} className="portal-page">
  <header><img src="/images/logo.svg" alt="Opticom Laboratório Óptico"/><span>ÁREA RESTRITA • FINANCEIRO</span><button id="logout" type="button" hidden>Encerrar sessão</button></header>
  <aside className="demo"><b>PILOTO RESTRITO</b> Avaliação da operação com dados exclusivamente fictícios. O cadastro público continua indisponível.</aside>
  <main id="app" aria-live="polite"><p className="muted">Verificando sessão...</p></main>
  <footer>Opticom Laboratório Óptico · Acesso exclusivo à equipe autorizada</footer>
 </div>;
}
