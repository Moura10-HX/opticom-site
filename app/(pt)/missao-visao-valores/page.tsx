import type { Metadata } from "next";
import MissionPage from "@/components/company/MissionPage";
export const metadata: Metadata = {
  title: "Missão, Visão e Valores",
  description: "Conheça a missão, a visão e os valores que orientam a Opticom e seu compromisso com a evolução das ópticas brasileiras.",
  alternates: { canonical: "/missao-visao-valores", languages: { "pt-BR": "/missao-visao-valores", es: "/es/missao-visao-valores", "x-default": "/missao-visao-valores" } },
};
export default function Page(){return <MissionPage/>;}
