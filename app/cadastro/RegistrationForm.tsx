"use client";
import { useLocale, t, localizeHref, LocalizedLink } from "@/lib/i18n";


/* Full document navigation intentionally isolates registration from the marketing scripts in other routes. */
/* eslint-disable @next/next/no-html-link-for-pages, @next/next/no-img-element */

import {useCallback,useEffect,useRef,useState} from "react";
import type {FormEvent,ReactNode} from "react";
import {demoCnpjs,emptyCompany,emptyAdministrator,emptyExtra,emptyReference,formatBirthDate,formatCpf,formatCnpj,isValidCnpj,normalizeCnpj,portfolioOptions,states,validateStep} from "@/lib/cadastro/schema";
import type {Company, Administrator, Extra, Reference, Registration} from "@/lib/cadastro/schema";
import styles from "./cadastro.module.css";
import TurnstileCheck from "./TurnstileCheck";
import PrivacyNotice from "./PrivacyNotice";
import {transferConsentText,transferConsentVersion,type TransferConsent} from "@/lib/cadastro/consent";

const steps = [
  {name:"Dados da empresa", subtitle:"Identificação e endereço"},
  {name:"Sócio administrador", subtitle:"Identificação do responsável"},
  {name:"Referências", subtitle:"Relacionamentos comerciais"},
  {name:"Perfil comercial", subtitle:"Seu negócio e interesses"},
];

function Field({label,value,onChange,required,readOnly,type="text",placeholder,wide, maxLength=250,inputMode,autoComplete}: {
  label:string;value:string;onChange?:(value:string)=>void;required?:boolean;readOnly?:boolean;type?:string;placeholder?:string;wide?:boolean;maxLength?:number;inputMode?:"numeric"|"tel"|"text";autoComplete?:string;
}) {
  const locale = useLocale();
 return <label className={wide ? styles.wide : ""}><span>{t(locale,label)}{required && <b> *</b>}</span><input type={type} value={value} onChange={e=>onChange?.(e.target.value)} readOnly={readOnly} placeholder={placeholder?t(locale,placeholder):undefined} maxLength={maxLength} inputMode={inputMode} autoComplete={autoComplete} aria-required={required || undefined}/></label>; }

function Select({label,value,onChange,options,required,wide}: {label:string;value:string;onChange:(value:string)=>void;options:string[];required?:boolean;wide?:boolean}) {
  const locale = useLocale();

  return <label className={wide?styles.wide:""}><span>{t(locale,label)}{required && <b> *</b>}</span><select value={value} onChange={e=>onChange(e.target.value)} aria-required={required || undefined}><option value="">{t(locale,"Selecione")}</option>{options.map(x=><option key={x} value={x}>{t(locale,x)}</option>)}</select></label>;
}

function SectionTitle({title,children}: {title:string;children?:ReactNode}) {
  const locale = useLocale();

  return <div className={styles.sectionTitle}><h3>{t(locale,title)}</h3>{children && <p>{children}</p>}</div>;
}

export default function RegistrationForm({preview,canSend,siteKey,provider}:{preview:boolean;canSend:boolean;siteKey:string|null;provider:"resend"|"titan"}) {
  const locale = useLocale();

  const [form,setForm]=useState<Registration>({company:{...emptyCompany},administrator:{...emptyAdministrator},references:[],extra:{...emptyExtra}});
  const [step,setStep]=useState(0);
  const [transferConsent,setTransferConsent]=useState<TransferConsent|null>(null);
  const [lookup,setLookup]=useState<{kind:"idle"|"loading"|"success"|"error";text:string}>({kind:"idle",text:""});
  const [error,setError]=useState("");
  const [submitting,setSubmitting]=useState(false);
  const [submitted,setSubmitted]=useState(false);
  const [protocol,setProtocol]=useState("");
  const [submissionBlocked,setSubmissionBlocked]=useState(false);
  const submissionIdRef=useRef<string|null>(null);
  const submittingRef=useRef(false);
  const lookupTokenRef=useRef<string|null>(null);
  const sendTokenRef=useRef<string|null>(null);
  const [lookupReady,setLookupReady]=useState(false);
  const [sendReady,setSendReady]=useState(false);
  const [lookupReset,setLookupReset]=useState(0);
  const [sendReset,setSendReset]=useState(0);
  const autoAttempted=useRef("");
  const onLookupToken=useCallback((token:string|null)=>{lookupTokenRef.current=token;setLookupReady(!!token);},[]);
  const onSendToken=useCallback((token:string|null)=>{sendTokenRef.current=token;setSendReady(!!token);},[]);
  const heading=useRef<HTMLHeadingElement>(null);
  const previousCnpj=useRef("");
  const queryRef=useRef<AbortController|null>(null);
  const firstRender=useRef(true);
  const c=form.company;
  const extra=form.extra;

  useEffect(()=>{
    if(firstRender.current){ firstRender.current=false;return; }
    heading.current?.focus();
  },[step,submitted]);

  const setCompany=(key:keyof Company,value:string)=>setForm(f=>({...f,company:{...f.company,[key]:value}}));
  const setExtra=<K extends keyof Extra>(key:K,value:Extra[K])=>setForm(f=>({...f,extra:{...f.extra,[key]:value}}));
  const setAdministrator=(key:keyof Administrator,value:string)=>{setError("");setForm(f=>({...f,administrator:{...f.administrator,[key]:value}}));};
  const setReference=(index:number,key:keyof Reference,value:string)=>setForm(f=>({...f,references:f.references.map((item,i)=>i===index?{...item,[key]:value}:item)}));
  const changeCnpj=(value:string)=>{
    setError("");
    queryRef.current?.abort();
    previousCnpj.current="";
    autoAttempted.current="";
    const formatted=formatCnpj(value);
    setForm(f=>({...f,company:normalizeCnpj(formatted)===normalizeCnpj(f.company.cnpj)?{...f.company,cnpj:formatted}:{...emptyCompany,cnpj:formatted}}));
    setLookup({kind:"idle",text:""});
  };

  const consult=useCallback(async (raw:string)=>{
    if(!isValidCnpj(raw)){setLookup({kind:"error",text:"Confira o CNPJ antes de consultar."});return;}
    const cnpj=normalizeCnpj(raw);
    if(previousCnpj.current===cnpj)return;
    const token=lookupTokenRef.current;
    if(!preview&&!token){setLookup({kind:"error",text:"Conclua a verificação de segurança antes de consultar."});return;}
    previousCnpj.current=cnpj;
    autoAttempted.current=cnpj;
    if(!preview){onLookupToken(null);setLookupReset(v=>v+1);}
    queryRef.current?.abort();
    const controller=new AbortController();
    queryRef.current=controller;
    setLookup({kind:"loading",text:"Consultando os dados da empresa..."});
    try {
      const res=await fetch("/api/cadastro/consultar",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(preview?{cnpj}:{cnpj,turnstileToken:token}),signal:controller.signal});
      const data=await res.json();
      if(controller.signal.aborted)return;
      if(!res.ok || !data.company)throw new Error(data.error || "Consulta indisponível.");
      setForm(f=>normalizeCnpj(f.company.cnpj)===cnpj?{...f,company:{...f.company,...data.company,cnpj:formatCnpj(cnpj),stateRegistration:f.company.stateRegistration,whatsapp:f.company.whatsapp}}:f);
      setLookup({kind:"success",text:data.source==="demo"?"Dados fictícios preenchidos. Revise e complemente os campos.":"Dados preenchidos. Confira e complete as informações."});
    } catch(e){
      if(controller.signal.aborted)return;
      previousCnpj.current="";
      setLookup({kind:"error",text:e instanceof Error?e.message:"Não foi possível consultar. Você pode preencher os dados manualmente."});
    }
  },[preview,onLookupToken]);

  useEffect(()=>{
    if(step!==0 || !isValidCnpj(c.cnpj) || (!preview&&!lookupReady) || autoAttempted.current===normalizeCnpj(c.cnpj))return;
    const timeout=setTimeout(()=>void consult(c.cnpj),450);
    return()=>clearTimeout(timeout);
  },[c.cnpj,consult,step,preview,lookupReady]);

  async function next(e:FormEvent) {
    e.preventDefault();
    const validation=validateStep(form,step);
    if(validation){setError(validation);return;}
    setError("");
    if(step<3){setStep(step+1);return;}
    if(!preview&&!canSend){setError("Envio ainda não habilitado.");return;}
    if(!preview&&!transferConsent){setError("Confirme o aceite do aviso de privacidade antes de enviar.");return;}
    for(let s=0;s<3;s++){const message=validateStep(form,s);if(message){setStep(s);setError(message);return;}}
    if(submittingRef.current||submissionBlocked)return;
    const token=sendTokenRef.current;
    if(!preview&&!token){setError("Conclua a verificação de segurança antes de enviar.");return;}
    if(!preview){if(!submissionIdRef.current)submissionIdRef.current=crypto.randomUUID();onSendToken(null);setSendReset(v=>v+1);}
    submittingRef.current=true;setSubmitting(true);
    let serverResponded=false;
    try {
      const res=await fetch("/api/cadastro/enviar",{method:"POST",cache:"no-store",headers:{"Content-Type":"application/json"},body:JSON.stringify(preview?form:{registration:form,turnstileToken:token,submissionId:submissionIdRef.current,transferConsent})});
      const data=await res.json();
      // Unknown gateway/server responses might occur after the provider accepted.
      // Only known pre-send validation/anti-bot failures can be retried.
      serverResponded=preview||data.success===true||data.uncertain===true||
        ([400,403,404,429].includes(res.status)&&typeof data.error==="string")||
        (data.retrySafe===true&&res.status===503);
      if(data.uncertain===true&&!preview)setSubmissionBlocked(true);
      if(typeof data.protocol==="string")setProtocol(data.protocol);
      if(!res.ok || (preview?data.simulated!==true:data.success!==true))throw new Error(data.error || "Não foi possível concluir.");
      setForm({company:{...emptyCompany},administrator:{...emptyAdministrator},references:[],extra:{...emptyExtra}});
      setTransferConsent(null);setSubmitted(true);
    } catch(e){if(!preview&&!serverResponded){setSubmissionBlocked(true);setError("Não foi possível confirmar o envio. Antes de repetir, consulte a Opticom.");}else setError(e instanceof Error?e.message:"Tente novamente.");} finally {submittingRef.current=false;setSubmitting(false);}
  }
  function restart(){setTransferConsent(null);setForm({company:{...emptyCompany},administrator:{...emptyAdministrator},references:[],extra:{...emptyExtra}});setStep(0);setLookup({kind:"idle",text:""});setSubmitted(false);setProtocol("");setSubmissionBlocked(false);submissionIdRef.current=null;previousCnpj.current="";autoAttempted.current="";setError("");}

  function changeConsent(accepted:boolean){setTransferConsent(accepted?{version:transferConsentVersion,accepted:true,acceptedAt:new Date().toISOString()}:null);setExtra("acknowledged",accepted);setError("");}
  const field=(key:keyof Company,label:string,options:{required?:boolean;readOnly?:boolean;type?:string;wide?:boolean;placeholder?:string;maxLength?:number}={})=><Field label={label} value={c[key]} onChange={value=>setCompany(key,value)} {...options}/>;

  return <main className={styles.page}>
    <header className={styles.header}><a href={localizeHref(locale,"/")} aria-label={t(locale,"Página inicial Opticom")}><img src="/images/logo.svg" alt={t(locale,"Opticom Laboratório Óptico")}/></a><span className={styles.headerText}>{t(locale,"ÁREA DE PARCEIROS ")}<span>•</span>{t(locale," ÓTICAS E REVENDEDORES")}</span><a href={localizeHref(locale,"/")} className={styles.backLink}>{t(locale,"← Voltar ao site")}</a></header>
    {preview&&<div className={styles.preview} role="note"><strong>{t(locale,"PRÉVIA INTERNA")}</strong><span>{t(locale,"Use somente informações fictícias. Nenhum dado será gravado, enviado ou consultado na Receita Federal.")}</span></div>}
    <div className={styles.shell}>
      <aside className={styles.sidebar}>
        <div className={styles.sidebarTop}><span className={styles.eyebrow}>{t(locale,"CRESCIMENTO EM PARCERIA")}</span><h1>{t(locale,"Seja cliente ")}<em>Opticom.</em></h1><p>{t(locale,"Uma parceria começa por conhecer o seu negócio. Preencha seu cadastro e dê o próximo passo com a gente.")}</p></div>
        <ol className={styles.steps} aria-label={t(locale,"Etapas do cadastro")}>{steps.map((item,i)=><li key={item.name} className={i===step&&!submitted?styles.current:i<step||submitted?styles.done:""} aria-current={i===step&&!submitted?"step":undefined}><span className={styles.stepNumber}>{i<step||submitted?"✓":String(i+1).padStart(2,"0")}</span><span><b>{t(locale,item.name)}</b><small>{t(locale,item.subtitle)}</small></span></li>)}</ol>
        <div className={styles.sidebarFoot}><span className={styles.lensMark} aria-hidden="true">◎</span><p>{t(locale,"Laboratório óptico ")}<br/><strong>{t(locale,"Tecnologia que aproxima.")}</strong></p></div>
      </aside>
      <section className={styles.panel}>
        <div className={styles.mobileProgress}><span>{submitted?t(locale,"Concluído"):`ETAPA ${step+1} ${locale==="es"?"DE":"DE"} 4`}</span><div><i style={{width:submitted?"100%":`${(step+1)*25}%`}}/></div></div>
        {submitted ? <div className={styles.successScreen}><span className={styles.successIcon}>✓</span><h2 ref={heading} tabIndex={-1}>{preview?t(locale,"Simulação concluída!"):t(locale,"Solicitação encaminhada!")}</h2><p>{preview?t(locale,"O fluxo de cadastro foi validado nesta prévia. Nenhum cadastro foi armazenado ou enviado."):<>{t(locale,"Sua solicitação foi encaminhada para o setor responsável, após análise das informações e processamento dos dados nossa equipe entrará em contato para seguir com o seu primeiro pedido. ")}<span className={styles.successHighlight}>{t(locale,"Parabéns por dar um passo importante na evolução do seu negócio.")}</span></>}</p>{protocol&&!preview&&<p><strong>Protocolo: {protocol}</strong></p>}{preview&&<button type="button" className={styles.primary} onClick={restart}>{t(locale,"Recomeçar demonstração")}</button>}<a className={styles.backLink} href={localizeHref(locale,"/")}>{t(locale,"Voltar ao site")}</a></div> :
          <form onSubmit={next} noValidate>
            <div className={styles.formHead}><div><div className={styles.kicker}>ETAPA {String(step+1).padStart(2,"0")} / 04</div><h2 ref={heading} tabIndex={-1}>{t(locale,steps[step].name)}</h2><p>{[t(locale,"Comece pelo CNPJ. Complete o que não estiver disponível na consulta."),t(locale,"Informe os dados do sócio administrador da empresa."),t(locale,"Adicione fornecedores ou parceiros comerciais, se desejar."),t(locale,"Ajude nossa equipe a entender o perfil da sua ótica.")][step]}</p></div><span className={styles.requiredNote}>{t(locale,"* Campos obrigatórios")}</span></div>
            {step===0&&<>
              <div className={styles.lookupBox}>
                <div className={styles.lookupHeading}><span aria-hidden="true">⌕</span><div><h3>Consulta de CNPJ</h3><p>{t(locale,"O preenchimento começa automaticamente após um CNPJ válido.")}</p></div></div>
                <div className={styles.lookupRow}><label><span>CNPJ <b>*</b></span><input value={c.cnpj} onChange={e=>changeCnpj(e.target.value)} placeholder="00.000.000/0000-00" maxLength={18} autoCapitalize="characters" spellCheck={false} aria-required="true"/></label><button type="button" onClick={()=>{previousCnpj.current="";void consult(c.cnpj);}} disabled={lookup.kind==="loading"||(!preview&&!lookupReady)} className={styles.primary}>{lookup.kind==="loading"?t(locale,"Consultando..."):t(locale,"Consultar CNPJ")}</button></div>
                {!preview&&(siteKey?<TurnstileCheck key={lookupReset} siteKey={siteKey} action="cnpj_lookup" onToken={onLookupToken}/>:<p className={styles.errorText} role="status">{t(locale,"Verificação de segurança indisponível. Você pode preencher os dados manualmente.")}</p>)}
                {preview&&<div className={styles.demoRow}><span>{t(locale,"Para testar:")}</span>{demoCnpjs.map(id=><button key={id} type="button" onClick={()=>changeCnpj(id)}>{formatCnpj(id)}</button>)}</div>}
                {lookup.text&&<p className={lookup.kind==="error"?styles.errorText:styles.lookupStatus} role="status">{t(locale,lookup.text)}</p>}
              </div>
              <SectionTitle title={t(locale,"Identificação da empresa")}/>
              <div className={styles.grid}>
                {field("legalName",t(locale,"Razão social"),{required:true,wide:true})}
                {field("tradeName",t(locale,"Nome fantasia"))}
                {field("status",t(locale,"Situação cadastral"),{readOnly:true,placeholder:t(locale,"Retorno da consulta")})}
                {field("stateRegistration",t(locale,"Inscrição estadual"),{required:true,placeholder:t(locale,"Número da IE ou ISENTO"),wide:true})}
              </div>
              <p className={styles.hint}>{t(locale,"Informe a inscrição estadual. Se a empresa for MEI e estiver isenta de IE, digite ISENTO.")}</p>
              <SectionTitle title={t(locale,"Comunicação comercial")}/>
              <div className={styles.grid}>{field("email",t(locale,"E-mail da empresa"),{type:"email",required:true,wide:true})}{field("phone",t(locale,"Telefone com DDD"),{type:"tel",required:true,placeholder:"(00) 0000-0000"})}{field("whatsapp",t(locale,"WhatsApp com DDD"),{type:"tel",required:true,placeholder:"(00) 00000-0000"})}</div>
              <SectionTitle title={t(locale,"Endereço da empresa")}/>
              <div className={styles.grid}>{field("cep",t(locale,"CEP"),{required:true,maxLength:9})}{field("number","Número",{required:true})}{field("street",t(locale,"Logradouro"),{wide:true,required:true})}{field("district",t(locale,"Bairro"),{required:true})}{field("complement","Complemento")}{field("city",t(locale,"Cidade"),{required:true})}<Select label={t(locale,"UF")} value={c.uf} options={states} onChange={value=>setCompany("uf",value)} required/></div>
            </>}
            {step===1&&<>
              <div className={styles.group}>
                <div className={styles.groupHead}><h3>{t(locale,"Dados do sócio administrador")}</h3></div>
                <div className={styles.grid}>
                  <Field label={t(locale,"Nome completo")} value={form.administrator.name} onChange={v=>setAdministrator("name",v)} required wide autoComplete="off"/>
                  <Field label="CPF" value={form.administrator.cpf} onChange={v=>setAdministrator("cpf",formatCpf(v))} placeholder="000.000.000-00" maxLength={14} inputMode="numeric" required autoComplete="off"/>
                  <Field label={t(locale,"Data de nascimento")} value={form.administrator.birthDate} onChange={v=>setAdministrator("birthDate",formatBirthDate(v))} placeholder="DD/MM/AAAA" maxLength={10} inputMode="numeric" required autoComplete="off"/>
                  <Field label={t(locale,"WhatsApp com DDD")} type="tel" value={form.administrator.whatsapp} onChange={v=>setAdministrator("whatsapp",v)} placeholder="(00) 00000-0000" maxLength={16} required wide autoComplete="off"/>
                </div>
              </div>
              {preview&&<p className={styles.hint}>{t(locale,"Nesta prévia, informe somente dados fictícios.")}</p>}
            </>}
            {step===2&&<>
              <div className={styles.notice}><strong>{t(locale,"Referências são opcionais.")}</strong><p>{t(locale,"Indique contatos comerciais que possam confirmar a atuação de sua empresa. Informe somente referências que você está autorizado a compartilhar.")}</p></div>
              {form.references.map((reference,i)=><div key={i} className={styles.group}><div className={styles.groupHead}><h3>{t(locale,"Referência ")}{i+1}</h3><button type="button" className={styles.remove} onClick={()=>setForm(f=>({...f,references:f.references.filter((_,n)=>n!==i)}))}>{t(locale,"Remover")}</button></div><div className={styles.grid}><Field label={t(locale,"Empresa / fornecedor")} value={reference.company} onChange={v=>setReference(i,"company",v)} required/><Field label={t(locale,"Telefone comercial")} value={reference.phone} type="tel" onChange={v=>setReference(i,"phone",v)} required/></div></div>)}
              {form.references.length<3&&<button className={styles.outline} type="button" onClick={()=>setForm(f=>({...f,references:[...f.references,{...emptyReference}]}))}>{t(locale,"＋ Adicionar referência comercial")}</button>}
            </>}
            {step===3&&<>
              <SectionTitle title={t(locale,"Sobre a sua empresa")}/>
              <div className={styles.grid}>
                <Select label="Tipo de empresa" value={extra.businessType} onChange={v=>setExtra("businessType",v)} options={["Ótica independente","Rede de óticas","Laboratório óptico","Distribuidor / revendedor","Outro"]} required/>
                <fieldset className={styles.portfolio}>
                  <legend>{t(locale,"Interesse no portfólio")}</legend>
                  <p>{t(locale,"Selecione todas as marcas de seu interesse (opcional).")}</p>
                  <div className={styles.portfolioOptions}>{portfolioOptions.map(brand=>
                    <label key={brand} className={styles.portfolioChoice}>
                      <input type="checkbox" checked={extra.interested.includes(brand)} onChange={e=>setExtra("interested",portfolioOptions.filter(item=>item===brand?e.target.checked:extra.interested.includes(item)))}/>
                      <span>{t(locale,brand)}</span>
                    </label>)}</div>
                </fieldset>
                <Select label={t(locale,"Canal de atuação")} value={extra.channel} onChange={v=>setExtra("channel",v)} options={["Loja física","Venda on-line","Ambos","Outro"]} required/>
                <Select label={t(locale,"Como conheceu a Opticom?")} value={extra.origin} onChange={v=>setExtra("origin",v)} options={["Representante comercial","Indicação","Vision Tech Day","Redes sociais","Pesquisa na internet","Outro"]}/>
                <label className={styles.wide}><span>{t(locale,"Observações comerciais (opcional)")}</span><textarea value={extra.notes} onChange={e=>setExtra("notes",e.target.value)} maxLength={1500} placeholder={t(locale,"Conte um pouco sobre seu negócio ou interesse na parceria.")}/></label>
              </div>
              <SectionTitle title={t(locale,"Revise o cadastro")}/>
              <div className={styles.review}><strong>{c.legalName}</strong><span>{c.cnpj} · {c.city}/{c.uf}</span><span>{t(locale,"Sócio administrador: ")}{form.administrator.name} · {form.references.length}{t(locale," referência(s)")}</span>{extra.interested.length>0&&<span>{t(locale,"Interesse no portfólio: ")}{extra.interested.map(brand=>t(locale,brand)).join(", ")}</span>}</div>
              <PrivacyNotice preview={preview} provider={provider}/>
              {!preview&&canSend&&siteKey&&<TurnstileCheck key={sendReset} siteKey={siteKey} action="register_submit" onToken={onSendToken}/>}
              <label className={styles.check}><input type="checkbox" checked={extra.marketing} onChange={e=>setExtra("marketing",e.target.checked)}/><span>{t(locale,"Gostaria de receber novidades, lançamentos e ofertas da Opticom. (Opcional)")}</span></label>
            </>}
            {error&&<div role="alert" className={styles.errorBox}>{t(locale,error)}{protocol&&!preview&&<p>Protocolo: {protocol}</p>}</div>}
            <div className={step===3?styles.finalActions:styles.actions}>
              {step>0?<button type="button" className={styles.outline} disabled={submitting} onClick={()=>{if(step===3){setTransferConsent(null);setExtra("acknowledged",false);}setStep(step-1);setError("");}}>{t(locale,"← Voltar")}</button>:<span/>}
              {step===3&&<label className={styles.check}><input type="checkbox" aria-required="true" checked={extra.acknowledged} disabled={submitting||submissionBlocked} onChange={e=>preview?setExtra("acknowledged",e.target.checked):changeConsent(e.target.checked)}/><span>{preview?t(locale,"Revisei os dados e compreendi que esta é uma simulação."):t(locale,transferConsentText)} *</span></label>}
              <button className={styles.primary} type="submit" disabled={submitting||lookup.kind==="loading"||(step===3&&!preview&&(!canSend||!sendReady||submissionBlocked||!transferConsent))}>{step<3?"Continuar →":submitting?t(locale,"Concluindo..."):preview?t(locale,"Concluir simulação"):canSend&&!submissionBlocked?t(locale,"Enviar cadastro"):t(locale,"Envio indisponível")}</button>
            </div>
          </form>}
      </section>
    </div>
    <footer className={styles.footer}><span>{t(locale,"Opticom Laboratório Óptico • Londrina, PR")}</span><a href={localizeHref(locale,"/contato")}>{t(locale,"Precisa de ajuda? Fale com a Opticom.")}</a></footer>
  </main>;
}
