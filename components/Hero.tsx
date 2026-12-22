import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ShieldCheck, Star } from "lucide-react";
import { getContent } from "@/data/content";
import { localHref, type Lang } from "@/lib/i18n";
import { Wordmark } from "./Wordmark";
import { Reveal } from "./Reveal";

const T = {
  es: {
    eyebrow: "Clínica",
    since: "Desde",
    available: "Citas disponibles esta semana",
    h1a: "Odontología precisa, ",
    h1em: "explicada",
    h1b: " con calma.",
    lead: "Tres clínicas de barrio en Los Ángeles. Presupuesto por escrito antes de empezar, seguros PPO y un equipo que te atiende en español o en inglés.",
    cta: "Reservar primera visita",
    prices: "Ver precios",
    team: "5 especialistas",
    licensed: "con licencia en California",
    free: "Primera visita gratis al iniciar tratamiento",
    alt: "Gabinete luminoso de la sede de Silver Lake con sillón dental turquesa",
    caption: "Silver Lake · gabinete 2",
    cityAlt: "Vista nocturna de Los Ángeles desde las colinas",
    reviews: "1,240 reseñas (ejemplo)",
  },
  en: {
    eyebrow: "Clinic",
    since: "Since",
    available: "Appointments available this week",
    h1a: "Precise dentistry, ",
    h1em: "explained",
    h1b: " calmly.",
    lead: "Three neighborhood clinics in Los Angeles. A written estimate before we start, PPO insurance and a team that speaks English or Spanish with you.",
    cta: "Book a first visit",
    prices: "See pricing",
    team: "5 specialists",
    licensed: "licensed in California",
    free: "First visit free when you start treatment",
    alt: "Bright treatment room at the Silver Lake office with a teal dental chair",
    caption: "Silver Lake · room 2",
    cityAlt: "Los Angeles at night seen from the hills",
    reviews: "1,240 reviews (sample)",
  },
};

export function Hero({ lang }: { lang: Lang }) {
  const { clinic, dentists, kpis, locations } = getContent(lang);
  const t = T[lang];
  return (
    <section aria-labelledby="hero-title" className="relative overflow-hidden pb-16 md:pb-24">
      <div className="glow -top-24 right-[-10%] size-[520px] opacity-80" aria-hidden />
      <div className="glow top-[45%] -left-40 size-[380px] opacity-50" aria-hidden />

      <div className="frame relative">
        {/* Franja de identidad: wordmark a la izquierda, datos de confianza a la derecha */}
        <div className="flex flex-col gap-5 pt-6 md:flex-row md:items-end md:justify-between md:gap-10 md:pt-10">
          <Reveal className="w-[62%] max-w-[420px] text-ink sm:w-[44%] md:w-[34%]">
            <span className="eyebrow">
              <b className="num">01</b> {t.eyebrow}
            </span>
            <div className="mt-5">
              <Wordmark />
            </div>
          </Reveal>
          <Reveal delay={80} className="flex flex-wrap items-center gap-2 md:justify-end md:pb-2">
            <span className="pill">
              {t.since} {clinic.founded}
            </span>
            <span className="pill hidden sm:inline-flex">{locations.map((l) => l.district).join(" · ")}</span>
            <span className="pill bg-card text-sea">
              <span className="size-1.5 rounded-full bg-sea" aria-hidden /> {t.available}
            </span>
          </Reveal>
        </div>
        <div className="mt-8 h-px bg-line md:mt-10" aria-hidden />

        {/* Titular + composición fotográfica asimétrica */}
        <div className="mt-10 grid gap-12 md:mt-14 lg:grid-cols-12 lg:gap-10">
          <Reveal className="flex flex-col lg:col-span-5 lg:pt-6">
            <h1 id="hero-title" className="font-display text-[50px] leading-[0.98] tracking-[-0.015em] text-balance md:text-[76px]">
              {t.h1a}
              <em className="sunmark not-italic md:italic">{t.h1em}</em>
              {t.h1b}
            </h1>
            <p className="mt-6 max-w-[44ch] text-[18px] leading-relaxed text-ink-2">{t.lead}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href={localHref(lang, "/reservar")} className="btn btn-sun group h-14 px-7 text-[16px]">
                {t.cta} <ArrowRight className="arrow size-4" />
              </Link>
              <Link href={localHref(lang, "/#precios")} className="btn btn-ghost h-14 px-7 text-[16px]">
                {t.prices}
              </Link>
            </div>

            <div className="mt-10 flex items-center gap-4">
              <div className="flex -space-x-3">
                {dentists.slice(0, 4).map((d) => (
                  <span key={d.id} className="relative size-11 overflow-hidden rounded-full border-2 border-paper bg-paper-2">
                    <Image src={d.image} alt="" fill sizes="44px" className="object-cover object-top" />
                  </span>
                ))}
              </div>
              <p className="text-[14px] leading-snug text-ink-2">
                <span className="font-medium text-ink">{t.team}</span> {t.licensed}
                <br />
                <span className="inline-flex items-center gap-1 text-mute">
                  <ShieldCheck className="size-3.5" strokeWidth={1.6} aria-hidden /> {t.free}
                </span>
              </p>
            </div>
          </Reveal>

          <Reveal delay={120} className="relative lg:col-span-7">
            <figure className="relative aspect-[5/4] overflow-hidden rounded-[var(--radius-panel)] bg-paper-2 shadow-[var(--shadow-lift)] md:aspect-[4/3] lg:ml-10">
              <Image src="/img/clinic-hero.jpg" alt={t.alt} fill priority sizes="(min-width: 1024px) 55vw, 100vw" className="object-cover" />
              <figcaption className="absolute bottom-4 left-4 rounded-full bg-card/90 px-3.5 py-1.5 text-[13px] backdrop-blur sm:top-4 sm:bottom-auto">
                {t.caption}
              </figcaption>
            </figure>

            {/* Segunda foto, escalonada: la ciudad */}
            <div className="absolute -bottom-10 -left-2 hidden w-[34%] overflow-hidden rounded-[var(--radius-card)] border-4 border-paper shadow-[var(--shadow-lift)] md:block lg:-left-4">
              <div className="relative aspect-[3/4]">
                <Image src="/img/la-night.jpg" alt={t.cityAlt} fill sizes="22vw" className="object-cover" />
              </div>
            </div>

            {/* Tarjeta flotante de confianza */}
            <div className="float absolute -top-5 right-4 rounded-2xl bg-card px-4 py-3 shadow-[var(--shadow-lift)] md:right-8">
              <div className="flex items-center gap-1 text-accent" aria-hidden>
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="size-4 fill-current" />
                ))}
              </div>
              <p className="num mt-1 text-[14px]">
                <span className="font-semibold">4.9</span> <span className="text-mute">· {t.reviews}</span>
              </p>
            </div>
          </Reveal>
        </div>

        {/* KPIs: una tira suave, escalonada respecto a la foto */}
        <Reveal delay={200} className="mt-16 md:mt-24 lg:mr-auto lg:w-[86%]">
          <dl className="card grid grid-cols-2 divide-line md:grid-cols-4 md:divide-x">
            {kpis.map((k) => (
              <div key={k.label} className="px-6 py-6 md:px-8 md:py-7">
                <dt className="sr-only">{k.label}</dt>
                <dd>
                  <span className="num text-[38px] leading-none font-medium tracking-[-0.03em] md:text-[46px]">{k.value}</span>
                  <span className="num ml-1 text-[17px] text-accent-deep">{k.unit}</span>
                  <p className="mt-2 text-[14px] text-ink-2">{k.label}</p>
                </dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </div>
    </section>
  );
}
