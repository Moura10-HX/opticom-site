import type { Metadata } from "next";
import CareersPage from "@/components/company/CareersPage";
export const metadata: Metadata = {
  title: "Trabaje con nosotros",
  description: "Forme parte de la trayectoria de Opticom. Conozca nuestras áreas de actividad y envíe su currículum para oportunidades profesionales en Londrina, Paraná.",
  alternates: { canonical: "/es/trabalhe-conosco", languages: { "pt-BR": "/trabalhe-conosco", es: "/es/trabalhe-conosco", "x-default": "/trabalhe-conosco" } },
};
export default function Page() { return <CareersPage />; }
