import type { Metadata } from "next";

import "@/components/visiontechday/styles/variables.css";
import "@/components/visiontechday/styles/theme.css";
import "@/components/visiontechday/styles/animations.css";

export const metadata: Metadata = {
  title: "Vision Tech Day 2026",

  description:
    "Evento gratuito da Opticom para empresários, gestores e profissionais do mercado óptico. Dia 01 de agosto de 2026, às 14h, em Londrina/PR.",

  alternates: {
    canonical: "/visiontechday",
  },

  openGraph: {
    title: "Vision Tech Day 2026 | Opticom",
    description:
      "Tecnologia, conhecimento e visão de futuro para óticas.",
    url: "/visiontechday",
    siteName: "Opticom",
    locale: "pt_BR",
    type: "website",

    images: [
      {
        url: "/visiontechday/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "Vision Tech Day 2026",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: "Vision Tech Day 2026 | Opticom",
    description:
      "Tecnologia, conhecimento e visão de futuro para óticas.",
    images: ["/visiontechday/og-image.jpg"],
  },

  robots: {
    index: true,
    follow: true,
  },
};

type VisionTechDayLayoutProps = Readonly<{
  children: React.ReactNode;
}>;

export default function VisionTechDayLayout({
  children,
}: VisionTechDayLayoutProps) {
  return <div className="vtdTheme">{children}</div>;
}