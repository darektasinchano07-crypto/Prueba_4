import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { stepsFor } from "@/lib/booking";
import { localHref, type Lang } from "@/lib/i18n";
import { Reveal } from "./Reveal";

const T = {
  es: {
    hints: ["Elige qué necesitas", "O el primero libre", "Huecos reales", "Sin crear cuenta", "Código y calendario"],
    eyebrow: "Cita online",
    title: "Reserva en dos minutos, a tu ritmo.",
    lead: "Cinco pasos cortos. Al final recibes un código de cita y puedes añadirla a tu calendario o confirmarla por WhatsApp.",
    start: "Empezar la reserva",
    urgent: "Tengo una urgencia",
    slots: "Huecos esta semana",
    slotsWhere: "En las 3 sedes",
  },
  en: {
    hints: ["Pick what you need", "Or the first available", "Real open slots", "No account needed", "Code and calendar"],
    eyebrow: "Book online",
    title: "Book in two minutes, at your own pace.",
    lead: "Five short steps. At the end you get a booking code and can add it to your calendar or confirm it on WhatsApp.",
    start: "Start booking",
    urgent: "I have an emergency",
    slots: "Openings this week",
    slotsWhere: "At all 3 offices",
  },
};

export function BookingCta({ lang }: { lang: Lang }) {
  const t = T[lang];
  const STEPS = stepsFor(lang);
  return (
    <section id="cita" aria-labelledby="cita-title" className="px-3 pb-20 md:px-5 md:pb-28">
      <div className="relative mx-auto max-w-[1400px] overflow-hidden rounded-[var(--radius-panel)] bg-ink text-paper">
        <div className="glow -top-40 right-[10%] size-[520px] opacity-70" aria-hidden />
        <div className="relative grid lg:grid-cols-12">
          <div className="px-6 py-14 md:px-14 md:py-20 lg:col-span-7">
            <p className="eyebrow border-paper/15 bg-paper/10 text-paper/80">
              <b className="num text-sun">08</b> {t.eyebrow}
            </p>
            <h2 id="cita-title" className="mt-5 font-display text-[44px] leading-[1.02] text-balance md:text-[64px]">
              {t.title}
            </h2>
            <p className="mt-4 max-w-[46ch] text-[17px] leading-relaxed text-paper/75">
              {t.lead}
            </p>

            <ol className="mt-10 grid gap-3 sm:grid-cols-5">
              {STEPS.map((s, i) => (
                <Reveal as="li" key={s} delay={i * 70} className="relative">
                  {i < STEPS.length - 1 ? <span className="absolute top-4 left-9 hidden h-px w-[calc(100%-1.5rem)] bg-paper/20 sm:block" aria-hidden /> : null}
                  <span className="num relative grid size-8 place-items-center rounded-full bg-sun text-[13px] font-semibold text-ink">{i + 1}</span>
                  <p className="mt-3 text-[15px] font-medium">{s}</p>
                  <p className="text-[13px] text-paper/60">{t.hints[i]}</p>
                </Reveal>
              ))}
            </ol>

            <div className="mt-10 flex flex-wrap gap-3">
              <Link href={localHref(lang, "/reservar")} className="btn btn-sun group h-14 px-7 text-[16px]">
                {t.start} <ArrowRight className="arrow size-4" aria-hidden />
              </Link>
              <Link href={localHref(lang, "/reservar?servicio=urgencias")} className="btn h-14 border-paper/25 px-6 text-paper hover:border-paper">
                {t.urgent}
              </Link>
            </div>
          </div>
          <div className="relative hidden min-h-[420px] lg:col-span-5 lg:block">
            <div className="absolute inset-6 overflow-hidden rounded-[var(--radius-card)]">
              <Image src="/img/cta-smile.jpg" alt="" fill sizes="35vw" className="object-cover" />
            </div>
            <div className="float absolute bottom-12 -left-6 rounded-2xl bg-card px-5 py-4 text-ink shadow-[var(--shadow-lift)]">
              <p className="text-[12px] text-mute">{t.slots}</p>
              <p className="text-[17px] font-medium">{t.slotsWhere}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
