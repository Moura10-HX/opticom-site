import Header from "@/components/visiontechday/Header/Header";
import Hero from "@/components/visiontechday/Hero/Hero";
import Retrospective from "@/components/visiontechday/Retrospective/Retrospective";
import UpcomingEdition from "@/components/visiontechday/UpcomingEdition/UpcomingEdition";

export default function VisionTechDayPage() {
  return (
    <>
      <Header />
      <main>
        <Hero />
        <Retrospective />
        <UpcomingEdition />
      </main>
    </>
  );
}