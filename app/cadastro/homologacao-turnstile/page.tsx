import type {Metadata} from "next";
import {headers} from "next/headers";
import {notFound} from "next/navigation";
import {homologationSiteKey} from "@/lib/cadastro/turnstile-homologation";
import HomologacaoForm from "./HomologacaoForm";
export const dynamic="force-dynamic";
export const metadata:Metadata={title:"Homologação temporária",robots:{index:false,follow:false}};
export default async function HomologacaoPage(){
  const h=await headers(),siteKey=homologationSiteKey(h.get("host"),h.get("x-forwarded-host"));
  if(!siteKey)notFound();
  return <HomologacaoForm siteKey={siteKey}/>;
}
