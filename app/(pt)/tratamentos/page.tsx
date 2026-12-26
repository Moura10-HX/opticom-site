import type { Metadata } from "next";
import TreatmentsPage from "@/components/treatments/TreatmentsPage";
export const metadata: Metadata = {
  title: "Tratamentos ópticos | Antirreflexo Premium",
  description: "Conheça o Antirreflexo Premium HayaMax Freeform super-hidrofóbico, com quatro cores residuais e 12 meses de garantia, além dos tratamentos Start, Safe e SKY da Opticom.",
  alternates: { canonical: "/tratamentos", languages: { "pt-BR": "/tratamentos", es: "/es/tratamentos", "x-default": "/tratamentos" } },
};
export default function Page() { return <TreatmentsPage />; }
