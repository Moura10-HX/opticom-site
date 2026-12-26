import type { Metadata } from "next";
import MissionPage from "@/components/company/MissionPage";
export const metadata: Metadata = {
  title: "Misión, Visión y Valores",
  description: "Conozca la misión, la visión y los valores que orientan a Opticom y su compromiso con la evolución de las ópticas brasileñas.",
  alternates: { canonical: "/es/missao-visao-valores", languages: { "pt-BR": "/missao-visao-valores", es: "/es/missao-visao-valores", "x-default": "/missao-visao-valores" } },
};
export default function Page(){return <MissionPage/>;}
