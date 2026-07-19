import Header from "@/components/visiontechday/Header/Header";
import Hero from "@/components/visiontechday/Hero/Hero";
import RegistrationSection from "@/components/visiontechday/RegistrationSection/RegistrationSection";
import SpeakersSection from "@/components/visiontechday/SpeakersSection/SpeakersSection";
import Location from "@/components/visiontechday/Location/Location";
import type { Metadata } from "next";

export const metadata: Metadata = {
  other: {
    "facebook-domain-verification":
      "43q6w8gt37vxmk15h77p4x687iwt0p",
  },
};

export default function VisionTechDayPage() {
  return (
    <>
      <Header />

      <Hero />

      <SpeakersSection />

      <RegistrationSection />

      <Location />
    </>
  );
}