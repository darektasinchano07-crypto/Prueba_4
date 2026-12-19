import { Hero } from "@/components/Hero";
import { Services } from "@/components/Services";
import { Team } from "@/components/Team";
import { BeforeAfter } from "@/components/BeforeAfter";
import { Pricing } from "@/components/Pricing";
import { Faq } from "@/components/Faq";
import { Locations } from "@/components/Locations";
import { BookingCta } from "@/components/BookingCta";

export default function Home() {
  return (
    <>
      <Hero />
      <Services />
      <Team />
      <BeforeAfter />
      {/* Zona baja: escaneable en segundos */}
      <Pricing />
      <Faq />
      <Locations />
      <BookingCta />
    </>
  );
}
