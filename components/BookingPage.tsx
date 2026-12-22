import { BookingWizard } from "@/components/booking/BookingWizard";
import { clinic } from "@/data/clinic";
import type { Lang } from "@/lib/i18n";

export type BookingSearch = { servicio?: string; dentista?: string; sede?: string };

const T = {
  es: {
    title: "Reservar cita",
    description: "Reserva tu cita en cinco pasos: servicio, dentista, fecha y hora, datos y confirmación.",
    eyebrow: "Reserva",
    h1a: "Pide tu cita, ",
    h1b: "sin prisas",
    lead: "Dos minutos, sin registro. ¿Prefieres hablar? Llama al",
  },
  en: {
    title: "Book an appointment",
    description: "Book in five steps: service, dentist, date and time, your details and confirmation.",
    eyebrow: "Booking",
    h1a: "Book your visit, ",
    h1b: "no rush",
    lead: "Two minutes, no account needed. Rather talk? Call",
  },
};

export function bookingMetadata(lang: Lang) {
  return { title: `${T[lang].title} — ${clinic.name}`, description: T[lang].description };
}

export function BookingPage({ lang, search }: { lang: Lang; search: BookingSearch }) {
  const t = T[lang];
  return (
    <section aria-labelledby="reservar-title" className="frame relative pt-6 pb-20 md:pt-10">
      <span className="glow -top-20 right-[10%] size-[360px]" aria-hidden />
      <div className="relative grid gap-4 md:grid-cols-12 md:items-end">
        <div className="md:col-span-8">
          <p className="eyebrow">
            <b>08</b> {t.eyebrow}
          </p>
          <h1 id="reservar-title" className="mt-5 font-display text-[44px] leading-[1.02] md:text-[64px]">
            {t.h1a}
            <span className="sunmark">{t.h1b}</span>.
          </h1>
        </div>
        <p className="text-[15px] text-ink-2 md:col-span-4 md:pb-2">
          {t.lead}{" "}
          <a className="num underline underline-offset-4" href={`tel:+1${clinic.mainPhone.replace(/\D/g, "")}`}>
            {clinic.mainPhone}
          </a>
          .
        </p>
      </div>
      <BookingWizard lang={lang} initialService={search.servicio} initialDentist={search.dentista} initialLocation={search.sede} />
    </section>
  );
}
