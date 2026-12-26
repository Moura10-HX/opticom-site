import type { Metadata } from "next";
import CareersPage from "@/components/company/CareersPage";
import { publicTurnstileSiteKey } from "@/lib/cadastro/turnstile";
import { careersDeliveryConfigured } from "@/lib/careers-mail";
export const dynamic="force-dynamic";
export const metadata: Metadata = {
  title: "Trabalhe Conosco",
  description: "Faça parte da trajetória da Opticom. Conheça nossas áreas de atuação e envie seu currículo para oportunidades profissionais em Londrina, Paraná.",
  alternates: { canonical: "/trabalhe-conosco", languages: { "pt-BR": "/trabalhe-conosco", es: "/es/trabalhe-conosco", "x-default": "/trabalhe-conosco" } },
};
export default function Page() { return <CareersPage siteKey={careersDeliveryConfigured()?publicTurnstileSiteKey():null} />; }
