import type { Metadata } from "next";

import "@/components/visiontechday/styles/variables.css";
import "@/components/visiontechday/styles/theme.css";
import "@/components/visiontechday/styles/animations.css";

export const metadata: Metadata = {
  title: "Vision Tech Day 2027",

  description:
    "Próxima edição do Vision Tech Day para empresários, gestores e profissionais do mercado óptico. A data e as inscrições serão anunciadas posteriormente.",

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
        url: "/visiontechday/hero/hero.webp",
        width: 1024,
        height: 1024,
        alt: "Vision Tech Day 2027",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: "Vision Tech Day 2027 | Opticom",
    description:
      "Tecnologia, conhecimento e visão de futuro para óticas. Data e inscrições a divulgar.",
    images: ["/visiontechday/hero/hero.webp"],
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