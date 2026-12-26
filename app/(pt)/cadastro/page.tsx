import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import {previewForHost,registrationEnabled} from "@/lib/cadastro/server";
import {publicTurnstileSiteKey} from "@/lib/cadastro/turnstile";
import {configuredDelivery,selectedProvider} from "@/lib/cadastro/delivery";
import RegistrationForm from "@/app/cadastro/RegistrationForm";

export const dynamic="force-dynamic";
export const metadata:Metadata={
 title:"Cadastro de clientes",description:"Seja parceiro do Laboratório Óptico Opticom.",
 alternates:{canonical:"/cadastro",languages:{"pt-BR":"/cadastro",es:"/es/cadastro"}},robots:{index:false,follow:false}
};
export default async function CadastroPage(){
 const h=await headers();
 const preview=previewForHost(h.get("host"),h.get("x-forwarded-host"));
 if(!preview&&!registrationEnabled())notFound();
 const delivery=configuredDelivery();
 const ready=!!delivery;
 if(!preview&&!ready)notFound();
 const siteKey=preview||!ready?null:publicTurnstileSiteKey();
 const canSend=!preview&&registrationEnabled()&&ready&&!!siteKey;
 return <RegistrationForm preview={preview} canSend={canSend} siteKey={siteKey} provider={delivery?.provider??selectedProvider()??"resend"}/>;
}
