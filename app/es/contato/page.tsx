import type { Metadata } from "next";
import {ContactSection} from "@/components/Opticom";
import {publicTurnstileSiteKey} from "@/lib/cadastro/turnstile";
export const dynamic="force-dynamic";
export const metadata:Metadata={title:"Contacto",description:"Hable con Opticom.",alternates:{canonical:"/es/contato",languages:{"pt-BR":"/contato",es:"/es/contato","x-default":"/contato"}}};
export default function Page(){return <ContactSection siteKey={publicTurnstileSiteKey()}/>;}
