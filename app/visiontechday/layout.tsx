import type { Metadata } from "next";

import "@/components/visiontechday/styles/variables.css";
import "@/components/visiontechday/styles/theme.css";
import "@/components/visiontechday/styles/animations.css";

export const metadata: Metadata = {
  title: "Vision Tech Day 2027",

  description:
    "Conheça o Vision Tech Day 2027 e reveja os melhores momentos da primeira edição de 2026. A data e as inscrições serão anunciadas posteriormente.",

  alternates: {
    canonical: "/visiontechday",
  },

  openGraph: {
    title: "Vision Tech Day 2027 | Opticom",
    description:
      "Tecnologia, conhecimento e visão de futuro para óticas. Data e inscrições a divulgar.",
    url: "/visiontechday",
    siteName: "Opticom",
    locale: "pt_BR",
    type: "website",

    images: [
      {
        url: "/visiontechday/retrospectiva-2026/auditorio.webp",
        width: 1600,
        height: 1060,
        alt: "Registro real da primeira edição do Vision Tech Day, em 2026",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: "Vision Tech Day 2027 | Opticom",
    description:
      "Tecnologia, conhecimento e visão de futuro para óticas. Data e inscrições a divulgar.",
    images: ["/visiontechday/retrospectiva-2026/auditorio.webp"],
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