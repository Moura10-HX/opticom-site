import type { Metadata } from "next";

import "@/components/visiontechday/styles/variables.css";
import "@/components/visiontechday/styles/theme.css";
import "@/components/visiontechday/styles/animations.css";

export const metadata: Metadata = {
  title: "Vision Tech Day 2027",

  description:
    "Conozca Vision Tech Day 2027 y reviva los mejores momentos de la primera edición de 2026.",

  alternates: {
    canonical: "/es/visiontechday", languages:{"pt-BR":"/visiontechday",es:"/es/visiontechday","x-default":"/visiontechday"},
  },

  openGraph: {
    title: "Vision Tech Day 2027 | Opticom",
    description:
      "Tecnología, conocimiento y visión de futuro para ópticas.",
    url: "/es/visiontechday",
    siteName: "Opticom",
    locale: "es",
    type: "website",

    images: [
      {
        url: "/visiontechday/retrospectiva-2026/auditorio.webp",
        width: 1600,
        height: 1060,
        alt: "Registro real de la primera edición de Vision Tech Day, en 2026",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: "Vision Tech Day 2027 | Opticom",
    description:
      "Tecnología, conocimiento y visión de futuro para ópticas.",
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