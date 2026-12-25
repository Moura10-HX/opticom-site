import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {previewMode, registrationEnabled, releaseReady} from "@/lib/cadastro/server";
import {isVerifiedSenderConfigured} from "@/lib/cadastro/mail";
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
  const canSend=registrationEnabled() && releaseReady() && process.env.OPTICOM_CADASTRO_EMAIL_ENABLED==="1" && !!process.env.CADASTRO_RESEND_API_KEY && isVerifiedSenderConfigured(process.env.CADASTRO_FROM_EMAIL);
  return <RegistrationForm preview={preview} canSend={canSend} />;
}
