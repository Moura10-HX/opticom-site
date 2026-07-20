import Header from "@/components/visiontechday/Header/Header";
import Hero from "@/components/visiontechday/Hero/Hero";
import RegistrationSection from "@/components/visiontechday/RegistrationSection/RegistrationSection";
import SpeakersSection from "@/components/visiontechday/SpeakersSection/SpeakersSection";
import Location from "@/components/visiontechday/Location/Location";
import Script from "next/script";

export default function VisionTechDayPage() {
  return (
    <>
      <Script id="google-tag-manager" strategy="afterInteractive">
        {`
          (function(w,d,s,l,i){
            w[l]=w[l]||[];
            w[l].push({
              'gtm.start': new Date().getTime(),
              event: 'gtm.js'
            });
            var f=d.getElementsByTagName(s)[0],
                j=d.createElement(s),
                dl=l!='dataLayer'?'&l='+l:'';
            j.async=true;
            j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;
            f.parentNode.insertBefore(j,f);
          })(window,document,'script','dataLayer','GTM-5GS6CF5X');
        `}
      </Script>

      <noscript>
        <iframe
          src="https://www.googletagmanager.com/ns.html?id=GTM-5GS6CF5X"
          height="0"
          width="0"
          style={{
            display: "none",
            visibility: "hidden",
          }}
          title="Google Tag Manager"
        />
      </noscript>

      <Header />
      <Hero />
      <SpeakersSection />
      <RegistrationSection />
      <Location />
    </>
  );
}