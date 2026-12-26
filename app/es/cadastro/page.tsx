import type { Metadata } from "next";
import CadastroPage from "@/app/(pt)/cadastro/page";
export const dynamic="force-dynamic";
export const metadata:Metadata={title:"Registro de clientes",description:"Sea socio del Laboratorio Óptico Opticom.",alternates:{canonical:"/es/cadastro",languages:{"pt-BR":"/cadastro",es:"/es/cadastro"}},robots:{index:false,follow:false}};
export default CadastroPage;
