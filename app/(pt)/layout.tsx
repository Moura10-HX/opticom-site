import type { Metadata } from "next";
import "../globals.css";
import LanguageSwitcher from "@/components/navigation/LanguageSwitcher";
import CookieConsent from "@/components/cookies/CookieConsent";

const siteTitle =
  "Opticom | Laboratório Óptico Especialista em Lentes FreeForm";

const siteDescription =
  "Laboratório óptico em Londrina especializado em lentes digitais. Lentes Hayamax, Varilux, Zeiss e Hoyalux"

export const metadata: Metadata = {
  metadataBase: new URL("https://www.opticom.com.br"),

  title: {
    default: siteTitle,
    template: "%s | Opticom",
  },

  description: siteDescription,

  applicationName: "Opticom Laboratório Óptico",

  alternates: {
    canonical: "/", languages: {"pt-BR":"/", es:"/es", "x-default":"/"},
  },

  openGraph: {
    type: "website",
    locale: "pt_BR",
    url: "/",
    siteName: "Opticom Laboratório Óptico",
    title: siteTitle,
    description: siteDescription,
  },

  twitter: {
    card: "summary_large_image",
    title: siteTitle,
    description: siteDescription,
  },

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },

  other: {
  "facebook-domain-verification":
    "43q6w8gt37vxmk15h77p4x687iwt0p",
},
};


export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body>
  {children}
  <CookieConsent />
  <LanguageSwitcher />
</body>
    </html>
  );
}