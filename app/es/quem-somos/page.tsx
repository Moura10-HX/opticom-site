import type { Metadata } from "next";
import AboutPage from "@/components/company/AboutPage";
export const metadata: Metadata = {
  title: "Quiénes somos",
  description: "Conozca Opticom, fabricante brasileño independiente de lentes oftálmicas, con tecnología HayaMax Freeform y presencia en todo Brasil.",
  alternates: { canonical: "/es/quem-somos", languages: { "pt-BR": "/quem-somos", es: "/es/quem-somos", "x-default": "/quem-somos" } },
};
export default function Page() { return <AboutPage />; }
