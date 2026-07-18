import Header from "@/components/visiontechday/Header/Header";
import Hero from "@/components/visiontechday/Hero/Hero";
import RegistrationSection from "@/components/visiontechday/RegistrationSection/RegistrationSection";
import SpeakersSection from "@/components/visiontechday/SpeakersSection/SpeakersSection";
import Location from "@/components/visiontechday/Location/Location";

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