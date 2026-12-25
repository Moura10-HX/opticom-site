"use client";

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
}) { return <label className={wide ? styles.wide : ""}><span>{label}{required && <b> *</b>}</span><input type={type} value={value} onChange={e=>onChange?.(e.target.value)} readOnly={readOnly} placeholder={placeholder} maxLength={maxLength} inputMode={inputMode} autoComplete={autoComplete} aria-required={required || undefined}/></label>; }

function Select({label,value,onChange,options,required,wide}: {label:string;value:string;onChange:(value:string)=>void;options:string[];required?:boolean;wide?:boolean}) {
  return <label className={wide?styles.wide:""}><span>{label}{required && <b> *</b>}</span><select value={value} onChange={e=>onChange(e.target.value)} aria-required={required || undefined}><option value="">Selecione</option>{options.map(x=><option key={x}>{x}</option>)}</select></label>;
}

function SectionTitle({title,children}: {title:string;children?:ReactNode}) {
  return <div className={styles.sectionTitle}><h3>{title}</h3>{children && <p>{children}</p>}</div>;
}

export default function RegistrationForm({preview,canSend,siteKey,provider}:{preview:boolean;canSend:boolean;siteKey:string|null;provider:"resend"|"titan"}) {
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
    if(!preview&&(!token||!transferConsent)){setLookup({kind:"error",text:"Conclua a verificação de segurança antes de consultar."});return;}
    previousCnpj.current=cnpj;
    autoAttempted.current=cnpj;
    if(!preview){onLookupToken(null);setLookupReset(v=>v+1);}
    queryRef.current?.abort();
    const controller=new AbortController();
    queryRef.current=controller;
    setLookup({kind:"loading",text:"Consultando os dados da empresa..."});
    try {
      const res=await fetch("/api/cadastro/consultar",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(preview?{cnpj}:{cnpj,turnstileToken:token,transferConsent}),signal:controller.signal});
      const data=await res.json();
      if(controller.signal.aborted)return;
      if(!res.ok || !data.company)throw new Error(data.error || "Consulta indisponível.");
      setForm(f=>normalizeCnpj(f.company.cnpj)===cnpj?{...f,company:{...f.company,...data.company,cnpj:formatCnpj(cnpj)}}:f);
      setLookup({kind:"success",text:data.source==="demo"?"Dados fictícios preenchidos. Revise e complemente os campos destacados." : data.source==="serpro"?"Dados da consulta oficial (Receita Federal via Serpro) preenchidos. Revise e complemente as informações.":"Dados públicos do CNPJ preenchidos via BrasilAPI. Revise e complemente os campos; a base pode ter defasagem."});
    } catch(e){
      if(controller.signal.aborted)return;
      previousCnpj.current="";
      setLookup({kind:"error",text:e instanceof Error?e.message:"Não foi possível consultar. Você pode preencher os dados manualmente."});
    }
  },[preview,onLookupToken,transferConsent]);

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
    if(!preview&&(!canSend||!transferConsent)){setError("Envio ainda não habilitado.");return;}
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
      setSubmitted(true);
    } catch(e){if(!preview&&!serverResponded){setSubmissionBlocked(true);setError("Não foi possível confirmar o envio. Antes de repetir, consulte a Opticom.");}else setError(e instanceof Error?e.message:"Tente novamente.");} finally {submittingRef.current=false;setSubmitting(false);}
  }
  function restart(){setForm({company:{...emptyCompany},administrator:{...emptyAdministrator},references:[],extra:{...emptyExtra}});setStep(0);setLookup({kind:"idle",text:""});setSubmitted(false);setProtocol("");setSubmissionBlocked(false);submissionIdRef.current=null;previousCnpj.current="";autoAttempted.current="";setError("");}

  function grantConsent(){setTransferConsent({version:transferConsentVersion,accepted:true,acceptedAt:new Date().toISOString()});setForm(f=>({...f,extra:{...f.extra,acknowledged:true}}));setError("");}
  function withdrawConsent(){queryRef.current?.abort();restart();onLookupToken(null);onSendToken(null);setLookupReset(v=>v+1);setSendReset(v=>v+1);setTransferConsent(null);}
  const field=(key:keyof Company,label:string,options:{required?:boolean;readOnly?:boolean;type?:string;wide?:boolean;placeholder?:string;maxLength?:number}={})=><Field label={label} value={c[key]} onChange={value=>setCompany(key,value)} {...options}/>;

  return <main className={styles.page}>
    <header className={styles.header}><a href="/" aria-label="Página inicial Opticom"><img src="/images/logo.svg" alt="Opticom Laboratório Óptico"/></a><span className={styles.headerText}>ÁREA DE PARCEIROS <span>•</span> ÓTICAS E REVENDEDORES</span><a href="/" className={styles.backLink}>← Voltar ao site</a></header>
    {preview&&<div className={styles.preview} role="note"><strong>PRÉVIA INTERNA</strong><span>Use somente informações fictícias. Nenhum dado será gravado, enviado ou consultado na Receita Federal.</span></div>}
    <div className={styles.shell}>
      <aside className={styles.sidebar}>
        <div className={styles.sidebarTop}><span className={styles.eyebrow}>CRESCIMENTO EM PARCERIA</span><h1>Seja cliente <em>Opticom.</em></h1><p>Uma parceria começa por conhecer o seu negócio. Preencha seu cadastro e dê o próximo passo com a gente.</p></div>
        <ol className={styles.steps} aria-label="Etapas do cadastro">{steps.map((item,i)=><li key={item.name} className={i===step&&!submitted?styles.current:i<step||submitted?styles.done:""} aria-current={i===step&&!submitted?"step":undefined}><span className={styles.stepNumber}>{i<step||submitted?"✓":String(i+1).padStart(2,"0")}</span><span><b>{item.name}</b><small>{item.subtitle}</small></span></li>)}</ol>
        <div className={styles.sidebarFoot}><span className={styles.lensMark} aria-hidden="true">◎</span><p>Laboratório óptico <br/><strong>Tecnologia que aproxima.</strong></p></div>
      </aside>
      <section className={styles.panel}>
        <div className={styles.mobileProgress}><span>{submitted?"Concluído":`ETAPA ${step+1} DE 4`}</span><div><i style={{width:submitted?"100%":`${(step+1)*25}%`}}/></div></div>
        {submitted ? <div className={styles.successScreen}><span className={styles.successIcon}>✓</span><h2 ref={heading} tabIndex={-1}>{preview?"Simulação concluída!":"Solicitação encaminhada!"}</h2><p>{preview?"O fluxo de cadastro foi validado nesta prévia. Nenhum cadastro foi armazenado ou enviado.":"O serviço de e-mail aceitou o encaminhamento para análise da equipe financeira Opticom. Isso não representa confirmação da entrega final nem aprovação automática do cadastro."}</p>{protocol&&!preview&&<p><strong>Protocolo: {protocol}</strong></p>}{preview&&<button type="button" className={styles.primary} onClick={restart}>Recomeçar demonstração</button>}<a className={styles.backLink} href="/">Voltar ao site</a></div> : !preview&&!transferConsent ?
          <div className={styles.group}>
            <SectionTitle title="Antes de começar">Leia o aviso de privacidade e confirme se deseja realizar o cadastro online.</SectionTitle>
            <PrivacyNotice preview={false} provider={provider}/>
            <label className={styles.check}><input type="checkbox" checked={false} onChange={e=>{if(e.target.checked)grantConsent();}}/><span>{transferConsentText}</span></label>
            <p className={styles.hint}>Se preferir não realizar a transferência, solicite o cadastro diretamente com o Financeiro pelo telefone <a className={styles.privacyLink} href="tel:+554333250600">(43) 3325-0600</a>, sem prejuízo da análise comercial. Não envie CPF ou outros dados pessoais pelo formulário de contato.</p>
          </div> :
          <form onSubmit={next} noValidate>
            <div className={styles.formHead}><div><div className={styles.kicker}>ETAPA {String(step+1).padStart(2,"0")} / 04</div><h2 ref={heading} tabIndex={-1}>{steps[step].name}</h2><p>{["Comece pelo CNPJ. Complete o que não estiver disponível na consulta.","Informe os dados do sócio administrador da empresa.","Adicione fornecedores ou parceiros comerciais, se desejar.","Ajude nossa equipe a entender o perfil da sua ótica."][step]}</p></div><span className={styles.requiredNote}>* Campos obrigatórios</span></div>
            {step===0&&<><PrivacyNotice preview={preview} provider={provider}/>
              <div className={styles.lookupBox}>
                <div className={styles.lookupHeading}><span aria-hidden="true">⌕</span><div><h3>Consulta de CNPJ</h3><p>O preenchimento começa automaticamente após um CNPJ válido. {preview?"Na versão prevista, a consulta usa a BrasilAPI, baseada em dados públicos da Receita Federal.":"Consulta de base pública, que pode conter informações desatualizadas."}</p></div></div>
                <div className={styles.lookupRow}><label><span>CNPJ <b>*</b></span><input value={c.cnpj} onChange={e=>changeCnpj(e.target.value)} placeholder="00.000.000/0000-00" maxLength={18} autoCapitalize="characters" spellCheck={false} aria-required="true"/></label><button type="button" onClick={()=>{previousCnpj.current="";void consult(c.cnpj);}} disabled={lookup.kind==="loading"||(!preview&&!lookupReady)} className={styles.primary}>{lookup.kind==="loading"?"Consultando...":"Consultar CNPJ"}</button></div>
                {!preview&&<p className={styles.hint}>O CNPJ será consultado em uma base pública e a segurança do acesso será verificada pelo Cloudflare Turnstile. <a href="#aviso-privacidade" className={styles.privacyLink}>Aviso de privacidade</a></p>}
                {!preview&&(siteKey?<TurnstileCheck key={lookupReset} siteKey={siteKey} action="cnpj_lookup" onToken={onLookupToken}/>:<p className={styles.errorText} role="status">Verificação de segurança indisponível. Você pode preencher os dados manualmente.</p>)}
                {preview&&<div className={styles.demoRow}><span>Para testar:</span>{demoCnpjs.map(id=><button key={id} type="button" onClick={()=>changeCnpj(id)}>{formatCnpj(id)}</button>)}</div>}
                {lookup.text&&<p className={lookup.kind==="error"?styles.errorText:styles.lookupStatus} role="status">{lookup.text}</p>}
              </div>
              <SectionTitle title="Identificação da empresa"/>
              <div className={styles.grid}>
                {field("legalName","Razão social",{required:true,wide:true})}
                {field("tradeName","Nome fantasia")}
                {field("status","Situação cadastral",{readOnly:true,placeholder:"Retorno da consulta"})}
                {field("stateRegistration","Inscrição estadual (ou isento)",{placeholder:"Preencha manualmente",wide:true})}
              </div>
              <p className={styles.hint}>A inscrição estadual não integra a consulta básica do CNPJ; informe-a conforme o cadastro estadual, quando aplicável.</p>
              <SectionTitle title="Comunicação comercial"/>
              <div className={styles.grid}>{field("email","E-mail da empresa",{type:"email",required:true,wide:true})}{field("phone","Telefone com DDD",{type:"tel",required:true,placeholder:"(00) 0000-0000"})}{field("whatsapp","WhatsApp com DDD",{type:"tel",placeholder:"(00) 00000-0000"})}</div>
              <SectionTitle title="Endereço da empresa"/>
              <div className={styles.grid}>{field("cep","CEP",{required:true,maxLength:9})}{field("number","Número",{required:true})}{field("street","Logradouro",{wide:true,required:true})}{field("district","Bairro",{required:true})}{field("complement","Complemento")}{field("city","Cidade",{required:true})}<Select label="UF" value={c.uf} options={states} onChange={value=>setCompany("uf",value)} required/></div>
            </>}
            {step===1&&<>
              <div className={styles.group}>
                <div className={styles.groupHead}><h3>Dados do sócio administrador</h3></div>
                <div className={styles.grid}>
                  <Field label="Nome completo" value={form.administrator.name} onChange={v=>setAdministrator("name",v)} required wide autoComplete="off"/>
                  <Field label="CPF" value={form.administrator.cpf} onChange={v=>setAdministrator("cpf",formatCpf(v))} placeholder="000.000.000-00" maxLength={14} inputMode="numeric" required autoComplete="off"/>
                  <Field label="Data de nascimento" value={form.administrator.birthDate} onChange={v=>setAdministrator("birthDate",formatBirthDate(v))} placeholder="DD/MM/AAAA" maxLength={10} inputMode="numeric" required autoComplete="off"/>
                  <Field label="WhatsApp com DDD" type="tel" value={form.administrator.whatsapp} onChange={v=>setAdministrator("whatsapp",v)} placeholder="(00) 00000-0000" maxLength={16} required wide autoComplete="off"/>
                </div>
              </div>
              <p className={styles.hint}>{preview?"Nesta prévia, informe somente dados fictícios.":"Informe somente os dados do sócio administrador que você está autorizado a compartilhar."}</p>
            </>}
            {step===2&&<>
              <div className={styles.notice}><strong>Referências são opcionais.</strong><p>Indique contatos comerciais que possam confirmar a atuação de sua empresa. Informe somente referências que você está autorizado a compartilhar.</p></div>
              {form.references.map((reference,i)=><div key={i} className={styles.group}><div className={styles.groupHead}><h3>Referência {i+1}</h3><button type="button" className={styles.remove} onClick={()=>setForm(f=>({...f,references:f.references.filter((_,n)=>n!==i)}))}>Remover</button></div><div className={styles.grid}><Field label="Empresa / fornecedor" value={reference.company} onChange={v=>setReference(i,"company",v)} required/><Field label="Telefone comercial" value={reference.phone} type="tel" onChange={v=>setReference(i,"phone",v)} required/></div></div>)}
              {form.references.length<3&&<button className={styles.outline} type="button" onClick={()=>setForm(f=>({...f,references:[...f.references,{...emptyReference}]}))}>＋ Adicionar referência comercial</button>}
            </>}
            {step===3&&<>
              <SectionTitle title="Sobre a sua empresa"/>
              <div className={styles.grid}>
                <Select label="Tipo de empresa" value={extra.businessType} onChange={v=>setExtra("businessType",v)} options={["Ótica independente","Rede de óticas","Laboratório óptico","Distribuidor / revendedor","Outro"]} required/>
                <Select label="Principal foco de vendas" value={extra.focus} onChange={v=>setExtra("focus",v)} options={["Lentes sob prescrição (surfaçadas)","Lentes de pronta entrega","Ambos","Outro"]} required/>
                <fieldset className={styles.portfolio}>
                  <legend>Interesse no portfólio</legend>
                  <p>Selecione todas as marcas de seu interesse (opcional).</p>
                  <div className={styles.portfolioOptions}>{portfolioOptions.map(brand=>
                    <label key={brand} className={styles.portfolioChoice}>
                      <input type="checkbox" checked={extra.interested.includes(brand)} onChange={e=>setExtra("interested",portfolioOptions.filter(item=>item===brand?e.target.checked:extra.interested.includes(item)))}/>
                      <span>{brand}</span>
                    </label>)}</div>
                </fieldset>
                <Select label="Canal de atuação" value={extra.channel} onChange={v=>setExtra("channel",v)} options={["Loja física","Venda on-line","Ambos","Outro"]} required/>
                <Select label="Como conheceu a Opticom?" value={extra.origin} onChange={v=>setExtra("origin",v)} options={["Representante comercial","Indicação","Vision Tech Day","Redes sociais","Pesquisa na internet","Outro"]}/>
                <label className={styles.wide}><span>Observações comerciais (opcional)</span><textarea value={extra.notes} onChange={e=>setExtra("notes",e.target.value)} maxLength={1500} placeholder="Conte um pouco sobre seu negócio ou interesse na parceria."/></label>
              </div>
              <SectionTitle title="Revise o cadastro"/>
              <div className={styles.review}><strong>{c.legalName}</strong><span>{c.cnpj} · {c.city}/{c.uf}</span><span>Sócio administrador: {form.administrator.name} · {form.references.length} referência(s)</span>{extra.interested.length>0&&<span>Interesse no portfólio: {extra.interested.join(", ")}</span>}</div>
              <PrivacyNotice preview={preview} provider={provider}/>
              {preview?<label className={styles.check}><input type="checkbox" checked={extra.acknowledged} onChange={e=>setExtra("acknowledged",e.target.checked)}/><span>Revisei os dados e compreendi que esta é uma simulação. *</span></label>:<p className={styles.hint}>Aceite de transferência registrado para esta solicitação.</p>}
              {!preview&&canSend&&siteKey&&<TurnstileCheck key={sendReset} siteKey={siteKey} action="register_submit" onToken={onSendToken}/>}
              <label className={styles.check}><input type="checkbox" checked={extra.marketing} onChange={e=>setExtra("marketing",e.target.checked)}/><span>Gostaria de receber novidades, lançamentos e ofertas da Opticom. (Opcional)</span></label>
            </>}
            {!preview&&!submitting&&!submissionBlocked&&<p className={styles.hint}><button className={styles.outline} type="button" onClick={withdrawConsent}>Cancelar aceite e cadastro online</button></p>}
            {error&&<div role="alert" className={styles.errorBox}>{error}{protocol&&!preview&&<p>Protocolo: {protocol}</p>}</div>}
            <div className={styles.actions}>
              {step>0?<button type="button" className={styles.outline} onClick={()=>{setStep(step-1);setError("");}}>← Voltar</button>:<span/>}
              <button className={styles.primary} type="submit" disabled={submitting||lookup.kind==="loading"||(step===3&&!preview&&(!canSend||!sendReady||submissionBlocked))}>{step<3?"Continuar →":submitting?"Concluindo...":preview?"Concluir simulação":canSend&&!submissionBlocked?"Enviar cadastro":"Envio indisponível"}</button>
            </div>
          </form>}
      </section>
    </div>
    <footer className={styles.footer}><span>Opticom Laboratório Óptico • Londrina, PR</span><a href="/contato">Precisa de ajuda? Fale com a Opticom.</a></footer>
  </main>;
}
