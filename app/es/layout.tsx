import type { Metadata } from "next";
import "../globals.css";
import LanguageSwitcher from "@/components/navigation/LanguageSwitcher";
import CookieConsent from "@/components/cookies/CookieConsent";

const siteTitle =
  "Opticom | Laboratorio Óptico Especialista en Lentes FreeForm";

const siteDescription =
  "Laboratorio óptico en Londrina especializado en lentes digitales. Lentes Hayamax, Varilux, Zeiss y Hoyalux"

export const metadata: Metadata = {
  metadataBase: new URL("https://www.opticom.com.br"),

  title: {
    default: siteTitle,
    template: "%s | Opticom",
  },

  description: siteDescription,

  applicationName: "Opticom Laboratorio Óptico",

  alternates: {
    canonical: "/es", languages: {"pt-BR":"/", es:"/es", "x-default":"/"},
  },

  openGraph: {
    type: "website",
    locale: "es",
    url: "/es",
    siteName: "Opticom Laboratorio Óptico",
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
    <html lang="es">
      <body>
  {children}
  <CookieConsent />
  <LanguageSwitcher />
</body>
    </html>
  );
}