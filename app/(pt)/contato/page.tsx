import type { Metadata } from "next";
import { ContactSection } from "@/components/Opticom";
import { publicTurnstileSiteKey } from "@/lib/cadastro/turnstile";
export const dynamic="force-dynamic";
export const metadata:Metadata={title:"Contato",description:"Fale com a Opticom.",alternates:{canonical:"/contato",languages:{"pt-BR":"/contato",es:"/es/contato","x-default":"/contato"}}};
export default function ContatoPage(){return <ContactSection siteKey={publicTurnstileSiteKey()}/>;}
