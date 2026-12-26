import type { Metadata } from "next";
import TreatmentsPage from "@/components/treatments/TreatmentsPage";
export const metadata: Metadata = {
  title: "Tratamientos ópticos | Antirreflejo Premium",
  description: "Conozca el Antirreflejo Premium HayaMax Freeform superhidrofóbico, con cuatro colores residuales y 12 meses de garantía, además de los tratamientos Start, Safe y Sky de Opticom.",
  alternates: { canonical: "/es/tratamentos", languages: { "pt-BR": "/tratamentos", es: "/es/tratamentos", "x-default": "/tratamentos" } },
};
export default function Page() { return <TreatmentsPage />; }
