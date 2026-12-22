import type { Lang } from "@/lib/i18n";
import { Hero } from "./Hero";
import { Services } from "./Services";
import { Team } from "./Team";
import { BeforeAfter } from "./BeforeAfter";
import { Pricing } from "./Pricing";
import { Faq } from "./Faq";
import { Locations } from "./Locations";
import { BookingCta } from "./BookingCta";

export function HomePage({ lang }: { lang: Lang }) {
  return (
    <>
      <Hero lang={lang} />
      <Services lang={lang} />
      <Team lang={lang} />
      <BeforeAfter lang={lang} />
      {/* Zona baja: escaneable en segundos */}
      <Pricing lang={lang} />
      <Faq lang={lang} />
      <Locations lang={lang} />
      <BookingCta lang={lang} />
    </>
  );
}
