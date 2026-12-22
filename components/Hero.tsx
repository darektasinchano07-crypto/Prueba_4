import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ShieldCheck, Star } from "lucide-react";
import { clinic, dentists, kpis, locations } from "@/data/clinic";
import { Wordmark } from "./Wordmark";
import { Reveal } from "./Reveal";

export function Hero() {
  return (
    <section aria-labelledby="hero-title" className="relative overflow-hidden pb-16 md:pb-24">
      <div className="glow -top-24 right-[-10%] size-[520px] opacity-80" aria-hidden />
      <div className="glow top-[45%] -left-40 size-[380px] opacity-50" aria-hidden />

      <div className="frame relative">
        {/* Meta + wordmark monumental (identidad v1) */}
        <div className="flex flex-wrap items-center gap-2 pt-6 md:pt-10">
          <span className="eyebrow">
            <b className="num">01</b> Clínica
          </span>
          <span className="pill">Desde {clinic.founded}</span>
          <span className="pill hidden sm:inline-flex">{locations.map((l) => l.district).join(" · ")}</span>
          <span className="pill ml-auto bg-card text-sea">
            <span className="size-1.5 rounded-full bg-sea" aria-hidden /> Citas disponibles esta semana
          </span>
        </div>
        <Reveal className="mt-6 w-[62%] max-w-[480px] text-ink sm:w-[44%] md:mt-8">
          <Wordmark />
        </Reveal>

        {/* Titular + composición fotográfica asimétrica */}
        <div className="mt-10 grid gap-12 md:mt-14 lg:grid-cols-12 lg:gap-10">
          <Reveal className="flex flex-col lg:col-span-5 lg:pt-6">
            <h1 id="hero-title" className="font-display text-[50px] leading-[0.98] tracking-[-0.015em] text-balance md:text-[76px]">
              Odontología precisa, <em className="sunmark not-italic md:italic">explicada</em> con calma.
            </h1>
            <p className="mt-6 max-w-[44ch] text-[18px] leading-relaxed text-ink-2">
              Tres clínicas de barrio en Los Ángeles. Presupuesto por escrito antes de empezar, seguros PPO y un equipo que te atiende en español o en inglés.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/reservar" className="btn btn-sun group h-14 px-7 text-[16px]">
                Reservar primera visita <ArrowRight className="arrow size-4" />
              </Link>
              <Link href="/#precios" className="btn btn-ghost h-14 px-7 text-[16px]">
                Ver precios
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
                <span className="font-medium text-ink">5 especialistas</span> con licencia en California
                <br />
                <span className="inline-flex items-center gap-1 text-mute">
                  <ShieldCheck className="size-3.5" strokeWidth={1.6} aria-hidden /> Primera visita gratis al iniciar tratamiento
                </span>
              </p>
            </div>
          </Reveal>

          <Reveal delay={120} className="relative lg:col-span-7">
            <figure className="relative aspect-[5/4] overflow-hidden rounded-[var(--radius-panel)] bg-paper-2 shadow-[var(--shadow-lift)] md:aspect-[4/3] lg:ml-10">
              <Image
                src="/img/hero-clinic.jpg"
                alt="Gabinete luminoso de la sede de Silver Lake con sillón dental"
                fill
                priority
                sizes="(min-width: 1024px) 55vw, 100vw"
                className="object-cover"
              />
              <figcaption className="absolute bottom-4 left-4 sm:top-4 sm:bottom-auto rounded-full bg-card/90 px-3.5 py-1.5 text-[13px] backdrop-blur">
                Silver Lake · gabinete 2
              </figcaption>
            </figure>

            {/* Segunda foto, escalonada: la ciudad */}
            <div className="absolute -bottom-10 -left-2 hidden w-[34%] overflow-hidden rounded-[var(--radius-card)] border-4 border-paper shadow-[var(--shadow-lift)] md:block lg:-left-4">
              <div className="relative aspect-[3/4]">
                <Image src="/img/la-street.jpg" alt="Calle soleada de Los Ángeles con palmeras" fill sizes="22vw" className="object-cover" />
              </div>
            </div>

            {/* Tarjeta flotante de confianza */}
            <div className="float absolute -top-5 right-4 rounded-2xl bg-card px-4 py-3 shadow-[var(--shadow-lift)] md:right-8">
              <div className="flex items-center gap-1 text-sun" aria-hidden>
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="size-4 fill-current" />
                ))}
              </div>
              <p className="num mt-1 text-[14px]">
                <span className="font-semibold">4.9</span> <span className="text-mute">· 1,240 reseñas (ejemplo)</span>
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
