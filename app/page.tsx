import Opticom from "@/components/Opticom";
import type { Metadata } from "next";

<meta name="facebook-domain-verification" content="43q6w8gt37vxmk15h77p4x687iwt0p" />

export const metadata: Metadata = {
  title:
    "Vision Tech Day 2026 | Opticom",

  description:
    "Evento exclusivo da Opticom para empresários, gestores e profissionais do mercado óptico. Inscreva-se gratuitamente para o Vision Tech Day 2026.",

  keywords: [
    "Vision Tech Day",
    "Opticom",
    "evento óptico",
    "mercado óptico",
    "ópticas",
    "laboratório óptico",
    "tecnologia óptica",
    "Londrina",
    "evento Opticom"
  ],

  alternates: {
    canonical:
      "https://www.opticom.com.br/visiontechday",
  },

  openGraph: {
    title:
      "Vision Tech Day 2026 | Opticom",

    description:
      "Tecnologia, conhecimento e visão de futuro para Óticas.",

    url:
      "https://www.opticom.com.br/visiontechday",

    siteName: "Opticom",

    locale: "pt_BR",

    type: "website",

    images: [
      {
        url: "https://www.opticom.com.br/visiontechday/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "Vision Tech Day 2026",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",

    title:
      "Vision Tech Day 2026 | Opticom",

    description:
      "Tecnologia, conhecimento e visão de futuro para Óticas.",

    images: [
      "https://www.opticom.com.br/visiontechday/og-image.jpg",
    ],
  },

  robots: {
    index: true,
    follow: true,
  },

  other: {
    "facebook-domain-verification":
      "43q6w8gt37vxmk15h77p4x687iwt0p",
  },
};

export default function HomePage() {
  return <Opticom />;
}