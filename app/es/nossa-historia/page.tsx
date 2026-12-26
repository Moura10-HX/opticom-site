import type { Metadata } from "next";
import HistoryPage from "@/components/company/HistoryPage";
export const metadata: Metadata = {
  title: "Nuestra historia",
  description: "Conozca la trayectoria de Opticom, desde sus raíces en la óptica y la optometría hasta la fabricación de lentes oftálmicas 100% Freeform.",
  alternates: { canonical: "/es/nossa-historia", languages: { "pt-BR": "/nossa-historia", es: "/es/nossa-historia", "x-default": "/nossa-historia" } },
};
export default function Page() { return <HistoryPage />; }
