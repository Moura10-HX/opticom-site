import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {previewMode, registrationEnabled, releaseReady} from "@/lib/cadastro/server";
import {publicTurnstileSiteKey} from "@/lib/cadastro/turnstile";
import RegistrationForm from "./RegistrationForm";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Cadastro de clientes",
  description: "Seja parceiro do Laboratório Óptico Opticom.",
  alternates: {canonical:"/cadastro"},
  robots: {index:false, follow:false}
};

export default function CadastroPage() {
  const preview = previewMode();
  if (!preview && !registrationEnabled()) notFound();
  const siteKey=preview||!releaseReady()?null:publicTurnstileSiteKey();
  // No personal-data delivery until the restricted portal has been implemented.
  const canSend=false;
  return <RegistrationForm preview={preview} canSend={canSend} siteKey={siteKey} />;
}
