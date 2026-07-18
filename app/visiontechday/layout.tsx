import type { Metadata } from "next";

import "@/components/visiontechday/styles/variables.css";
import "@/components/visiontechday/styles/theme.css";
import "@/components/visiontechday/styles/animations.css";

export const metadata: Metadata = {
  title: "Vision Tech Day 2026 | Opticom",
  description:
    "Tecnologia, conhecimento e visão de futuro para óticas.",
};

type VisionTechDayLayoutProps = Readonly<{
  children: React.ReactNode;
}>;

export default function VisionTechDayLayout({
  children,
}: VisionTechDayLayoutProps) {
  return <div className="vtdTheme">{children}</div>;
}