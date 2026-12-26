"use client";
import { useCallback,useRef,useState } from "react";
import { useLocale } from "@/lib/i18n";
import { CAREERS_PDF_LIMIT,careersAreas } from "@/lib/careers-schema";
import TurnstileCheck from "@/app/cadastro/TurnstileCheck";
import styles from "./CareersForm.module.css";

const words={
 pt:{
 title:"Envie seu currículo",name:"Nome completo",email:"E-mail",phone:"WhatsApp",area:"Área de interesse",choose:"Selecione uma área",areas:["Produção e laboratório","Comercial e atendimento","Administrativo e suporte","Outra área"],
 file:"Currículo",format:"PDF · até 3 MB",fileButton:"Selecionar PDF",noFile:"Nenhum arquivo selecionado",accept:"Concordo com o tratamento dos dados enviados para análise da minha candidatura.",submit:"Enviar candidatura",sending:"Enviando…",sent:"Candidatura enviada com sucesso.",thanks:"Obrigado pelo seu interesse em fazer parte da Opticom.",
 unavailable:"O envio está temporariamente indisponível. Tente novamente mais tarde.",invalid:"Revise os campos e selecione um currículo válido em PDF de até 3 MB.",security:"Confirme novamente a verificação de segurança.",limited:"Limite temporário atingido. Tente novamente mais tarde.",delivery:"Não foi possível confirmar o envio. Aguarde antes de tentar novamente.",
 },
 es:{
 title:"Envíe su currículum",name:"Nombre completo",email:"Correo electrónico",phone:"WhatsApp",area:"Área de interés",choose:"Seleccione un área",areas:["Producción y laboratorio","Comercial y atención","Administración y soporte","Otra área"],
 file:"Currículum",format:"PDF · hasta 3 MB",fileButton:"Seleccionar PDF",noFile:"Ningún archivo seleccionado",accept:"Acepto el tratamiento de los datos enviados para analizar mi candidatura.",submit:"Enviar candidatura",sending:"Enviando…",sent:"Candidatura enviada correctamente.",thanks:"Gracias por su interés en formar parte de Opticom.",
 unavailable:"El envío no está disponible temporalmente. Inténtelo más tarde.",invalid:"Revise los campos y seleccione un currículum válido en PDF de hasta 3 MB.",security:"Confirme de nuevo la verificación de seguridad.",limited:"Límite temporal alcanzado. Inténtelo más tarde.",delivery:"No se pudo confirmar el envío. Espere antes de intentarlo de nuevo.",
 },
};
function toBase64(file:File):Promise<string>{
 return new Promise((resolve,reject)=>{
  const reader=new FileReader();
  reader.onload=()=>{const data=typeof reader.result==="string"?reader.result.split(",",2)[1]:null;data?resolve(data):reject(Error("invalid"));};
  reader.onerror=()=>reject(Error("invalid"));reader.readAsDataURL(file);
 });
}
export default function CareersForm({siteKey}:{siteKey:string|null}){
 const c=useLocale()==="es"?words.es:words.pt;
 const [token,setToken]=useState<string|null>(null);
 const onToken=useCallback((value:string|null)=>setToken(value),[]);
 const [reset,setReset]=useState(0);
 const [status,setStatus]=useState<"idle"|"sending"|"sent">("idle");
 const [error,setError]=useState("");
 const [fileName,setFileName]=useState("");
 const inFlight=useRef(false);
 const form=useRef<HTMLFormElement>(null);
 async function submit(event:React.FormEvent<HTMLFormElement>){
   event.preventDefault();
   if(inFlight.current||!siteKey||!token)return;
   const data=new FormData(event.currentTarget);const file=data.get("pdf");
   if(!(file instanceof File)||file.size===0||file.size>CAREERS_PDF_LIMIT||!file.name.toLowerCase().endsWith(".pdf")||(file.type!==""&&file.type!=="application/pdf")){setError(c.invalid);return;}
   inFlight.current=true;setStatus("sending");setError("");
   try{
    const pdf=await toBase64(file);
    const response=await fetch("/api/candidatura",{method:"POST",headers:{"Content-Type":"application/json"},cache:"no-store",credentials:"same-origin",body:JSON.stringify({name:data.get("name"),email:data.get("email"),whatsapp:data.get("whatsapp"),area:data.get("area"),accept:data.get("accept")==="on",pdf,turnstileToken:token}),signal:AbortSignal.timeout(25_000)});
    const result=await response.json().catch(()=>null);
    if(response.ok&&result?.success===true&&result.code==="sent"){form.current?.reset();setStatus("sent");return;}
    setError(result?.code==="invalid"?c.invalid:result?.code==="limited"?c.limited:result?.code==="security_invalid"?c.security:result?.code==="unavailable"?c.unavailable:c.delivery);
    setStatus("idle");
   }catch{setError(c.delivery);setStatus("idle");}
   finally{inFlight.current=false;setToken(null);setReset(v=>v+1);}
 }
 if(status==="sent")return <div className={styles.panel} role="status"><span className={styles.success} aria-hidden="true">✓</span><h3>{c.sent}</h3><p>{c.thanks}</p></div>;
 return <form className={styles.panel} ref={form} method="post" action="/api/candidatura" onSubmit={submit} aria-labelledby="careers-form-title" aria-busy={status==="sending"}>
  <h3 id="careers-form-title">{c.title}</h3>
  <div className={styles.fields}>
   <label className={styles.full}>{c.name}<input name="name" autoComplete="name" minLength={2} maxLength={150} required/></label>
   <label>{c.email}<input name="email" type="email" autoComplete="email" maxLength={254} required/></label>
   <label>{c.phone}<input name="whatsapp" type="tel" autoComplete="tel" maxLength={32} minLength={8} required/></label>
   <label className={styles.full}>{c.area}<select name="area" defaultValue="" required><option value="" disabled>{c.choose}</option>{careersAreas.map((key,i)=><option key={key} value={key}>{c.areas[i]}</option>)}</select></label>
   <label className={styles.full}>{c.file}<span className={styles.fileHint}>{c.format}</span><span className={styles.filePicker}><span className={styles.fileButton} aria-hidden="true">{c.fileButton}</span><span className={styles.fileName} aria-hidden="true">{fileName||c.noFile}</span><input name="pdf" type="file" accept="application/pdf,.pdf" required onChange={e=>{const f=e.target.files?.[0];if(f&&(f.size>CAREERS_PDF_LIMIT||!f.name.toLowerCase().endsWith(".pdf"))){e.target.value="";setFileName("");setError(c.invalid);}else{setFileName(f?.name||"");setError("");}}}/></span></label>
  </div>
  <label className={styles.accept}><input type="checkbox" name="accept" required/><span>{c.accept}</span></label>
  {siteKey?<TurnstileCheck key={reset} siteKey={siteKey} action="careers_submit" onToken={onToken}/>:<p className={styles.error} role="status">{c.unavailable}</p>}
  {error&&<p className={styles.error} role="alert">{error}</p>}
  <button className={styles.submit} type="submit" disabled={!siteKey||!token||status==="sending"}>{status==="sending"?c.sending:c.submit}<span aria-hidden="true">→</span></button>
 </form>;
}
