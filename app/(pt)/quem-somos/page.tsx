import type { Metadata } from "next";
import AboutPage from "@/components/company/AboutPage";
export const metadata: Metadata = {
  title: "Quem Somos",
  description: "Conheça a Opticom, fabricante brasileira independente de lentes oftálmicas, com tecnologia HayaMax Freeform e atuação em todo o Brasil.",
  alternates: { canonical: "/quem-somos", languages: { "pt-BR": "/quem-somos", es: "/es/quem-somos", "x-default": "/quem-somos" } },
};
export default function Page() { return <AboutPage />; }
