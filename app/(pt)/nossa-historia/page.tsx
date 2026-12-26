import type { Metadata } from "next";
import HistoryPage from "@/components/company/HistoryPage";
export const metadata: Metadata = {
  title: "Nossa História",
  description: "Conheça a trajetória da Opticom, de suas raízes na óptica e optometria à fabricação de lentes oftálmicas 100% Freeform.",
  alternates: { canonical: "/nossa-historia", languages: { "pt-BR": "/nossa-historia", es: "/es/nossa-historia", "x-default": "/nossa-historia" } },
};
export default function Page() { return <HistoryPage />; }
