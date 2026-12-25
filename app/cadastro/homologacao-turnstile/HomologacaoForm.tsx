"use client";
import {useCallback,useRef,useState,type FormEvent} from "react";
import Image from "next/image";
import TurnstileCheck from "../TurnstileCheck";
import styles from "../cadastro.module.css";
export default function HomologacaoForm({siteKey}:{siteKey:string}){
  const [lookup,setLookup]=useState<string|null>(null),[submit,setSubmit]=useState<string|null>(null);
  const [code,setCode]=useState(""),[status,setStatus]=useState(""),[used,setUsed]=useState(false);
  const consumed=useRef(false),onLookup=useCallback((t:string|null)=>setLookup(t),[]),onSubmit=useCallback((t:string|null)=>setSubmit(t),[]);
  async function confirm(e:FormEvent){
    e.preventDefault();
    if(consumed.current||!lookup||!submit||lookup===submit||!/^[A-Za-z0-9_-]{43}$/.test(code))return;
    consumed.current=true;setUsed(true);setCode("");setLookup(null);setSubmit(null);setStatus("Verificando...");
    try{
      const response=await fetch("/api/cadastro/homologacao-turnstile",{method:"POST",cache:"no-store",headers:{"Content-Type":"application/json",Authorization:"Bearer "+code},body:JSON.stringify({lookupToken:lookup,submitToken:submit})});
      const data=await response.json();
      if(data.status==="turnstile_verified")setStatus(data.counter==="allowed"?"Turnstile (dois desafios) e contador anônimo validados. Nenhum cadastro enviado.":"Turnstile (dois desafios) validado; contador indisponível ou limitado. Nenhum cadastro enviado.");
      else setStatus("Homologação não confirmada. Não repita automaticamente.");
    }catch{setStatus("Homologação não confirmada. Não repita automaticamente.");}
  }
  return <main className={styles.page}><section style={{maxWidth:680,margin:"40px auto",padding:24}}>
    <Image src="/images/logo.svg" alt="Opticom" width={180} height={60} unoptimized style={{objectFit:"contain"}}/>
    <h1>Homologação interna temporária</h1>
    <p>Somente teste de segurança. Não informe CNPJ, CPF, e-mail ou outros dados pessoais. Não será realizado cadastro nem envio de mensagem.</p>
    {!used&&<form onSubmit={confirm}>
      <label htmlFor="test-code">Código único de homologação</label>
      <input id="test-code" type="password" value={code} autoComplete="off" spellCheck={false} onChange={e=>setCode(e.target.value)} maxLength={43} style={{display:"block",width:"100%",padding:10,marginBottom:20}}/>
      <p>Desafio de consulta</p><TurnstileCheck siteKey={siteKey} action="cnpj_lookup" onToken={onLookup}/>
      <p>Desafio de envio</p><TurnstileCheck siteKey={siteKey} action="register_submit" onToken={onSubmit}/>
      <button className={styles.primary} disabled={!lookup||!submit||lookup===submit||!/^[A-Za-z0-9_-]{43}$/.test(code)} type="submit">Homologar segurança</button>
    </form>}
    {status&&<p role="status" aria-live="polite">{status}</p>}
  </section></main>;
}
