"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Quote } from "lucide-react";
import { getContent } from "@/data/content";
import { localHref, type Lang } from "@/lib/i18n";
import { Reveal } from "./Reveal";

const T = {
  es: {
    all: "Todo el equipo",
    storyAlt: "Los Ángeles con palmeras al atardecer",
    eyebrow: "Equipo e historia",
    teamA: "Cinco especialistas, ",
    teamB: "un mismo trato",
    teamLead: "Elige a tu dentista o deja que te asignemos el primero disponible.",
    filter: "Filtrar por tratamiento",
    portrait: "Retrato de",
    years: "años de experiencia",
    book: "Pedir cita",
    bookWith: "Pedir cita con",
    noPref: "Sin preferencia",
    firstAvail: "Primer dentista disponible",
  },
  en: {
    all: "Whole team",
    storyAlt: "Los Angeles with palm trees at sunset",
    eyebrow: "Team & story",
    teamA: "Five specialists, ",
    teamB: "one way of caring",
    teamLead: "Pick your dentist or let us assign the first one available.",
    filter: "Filter by treatment",
    portrait: "Portrait of",
    years: "years of experience",
    book: "Book",
    bookWith: "Book with",
    noPref: "No preference",
    firstAvail: "First available dentist",
  },
};

export function Team({ lang }: { lang: Lang }) {
  const { dentists, services, story } = getContent(lang);
  const t = T[lang];
  const filters = [{ id: "all", name: t.all }, ...services.filter((s) => s.id !== "primera-visita").map((s) => ({ id: s.id, name: s.name }))];
  const [filter, setFilter] = useState("all");

  return (
    <section id="equipo" aria-labelledby="equipo-title" className="px-3 md:px-5">
      <div className="relative mx-auto max-w-[1400px] overflow-hidden rounded-[var(--radius-panel)] bg-paper-2 py-20 md:py-28">
        <div className="glow -top-32 -left-24 size-[420px] opacity-60" aria-hidden />

        <div className="frame relative">
          {/* Historia / fundación */}
          <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
            <Reveal className="relative lg:col-span-6">
              <div className="relative aspect-[4/3] overflow-hidden rounded-[var(--radius-card)] shadow-[var(--shadow-lift)] lg:-rotate-1">
                <Image src={story.image} alt={t.storyAlt} fill sizes="(min-width: 1024px) 45vw, 100vw" className="object-cover" />
              </div>
              <ol className="card relative -mt-12 ml-auto w-[88%] p-5 md:-mt-16 md:w-[78%] md:p-6">
                {story.milestones.map((m, i) => (
                  <li key={m.year} className={`flex items-baseline gap-4 py-2 ${i ? "border-t border-line" : ""}`}>
                    <span className="num w-12 shrink-0 text-[15px] font-medium text-accent-deep">{m.year}</span>
                    <span className="text-[15px] text-ink-2">{m.text}</span>
                  </li>
                ))}
              </ol>
            </Reveal>

            <Reveal delay={100} className="lg:col-span-6">
              <p className="eyebrow">
                <b className="num">03</b> {t.eyebrow}
              </p>
              <h2 id="equipo-title" className="mt-5 font-display text-[42px] leading-[1.02] text-balance md:text-[58px]">
                {story.title}
              </h2>
              {story.body.map((p) => (
                <p key={p.slice(0, 20)} className="mt-5 max-w-[56ch] text-[17px] leading-relaxed text-ink-2">
                  {p}
                </p>
              ))}
              <p className="mt-6 font-display text-[22px] italic text-ink">— {story.signature}</p>
            </Reveal>
          </div>

          {/* Equipo */}
          <div className="mt-24 flex flex-col gap-6 md:mt-32 md:flex-row md:items-end md:justify-between">
            <Reveal>
              <h3 className="font-display text-[36px] leading-tight md:text-[46px]">
                {t.teamA}
                <span className="sunmark">{t.teamB}</span>.
              </h3>
              <p className="mt-2 text-[16px] text-ink-2">{t.teamLead}</p>
            </Reveal>
            <div role="group" aria-label={t.filter} className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 md:mx-0 md:flex-wrap md:justify-end md:px-0">
              {filters.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  aria-pressed={filter === f.id}
                  onClick={() => setFilter(f.id)}
                  className="h-10 shrink-0 rounded-full border border-line bg-card px-4 text-[13px] whitespace-nowrap text-ink-2 transition-colors hover:border-ink aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-paper"
                >
                  {f.name}
                </button>
              ))}
            </div>
          </div>

          <ul className="no-scrollbar -mx-5 mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-4 md:mx-0 md:grid md:grid-cols-3 md:gap-5 md:overflow-visible md:px-0 lg:grid-cols-5">
            {dentists.map((d, i) => {
              const match = filter === "all" || d.serviceIds.includes(filter);
              return (
                <Reveal
                  as="li"
                  key={d.id}
                  delay={i * 70}
                  className={`w-[76%] shrink-0 snap-start sm:w-[44%] md:w-auto ${i % 2 === 1 ? "lg:mt-14" : ""}`}
                >
                  <article className={`card lift group flex h-full flex-col p-2 transition-opacity duration-300 ${match ? "" : "opacity-40"}`}>
                    <div className="relative aspect-[4/5] overflow-hidden rounded-[1.4rem] bg-paper">
                      <Image
                        src={d.image}
                        alt={`${t.portrait} ${d.name}`}
                        fill
                        sizes="(min-width: 1024px) 20vw, (min-width: 768px) 33vw, 76vw"
                        className="object-cover saturate-[0.85] transition-[transform,filter] duration-700 ease-[var(--ease-out)] group-hover:scale-[1.03] group-hover:saturate-100"
                      />
                      <span className="num absolute bottom-3 left-3 rounded-full bg-card/90 px-3 py-1 text-[12px] backdrop-blur">{d.years} {t.years}</span>
                    </div>
                    <div className="flex flex-1 flex-col px-3 pt-4 pb-2">
                      <p className="text-[12px] font-medium text-accent-deep">{d.role}</p>
                      <h4 className="mt-1 text-[17px] leading-snug font-medium">{d.name}</h4>
                      <p className="text-[14px] text-ink-2">{d.specialty}</p>
                      <p className="mt-3 flex gap-2 font-display text-[18px] leading-snug text-ink italic">
                        <Quote className="mt-1 size-3.5 shrink-0 text-sun" aria-hidden />
                        {d.quote}
                      </p>
                      <p className="num mt-3 text-[12px] text-mute">
                        {d.license} · {d.languages.join(" · ")}
                      </p>
                      <Link
                        href={localHref(lang, `/reservar?dentista=${d.id}${filter !== "all" && match ? `&servicio=${filter}` : ""}`)}
                        tabIndex={match ? 0 : -1}
                        className="mt-4 inline-flex h-10 items-center justify-between rounded-full bg-paper-2 px-4 text-[13px] font-medium transition-colors hover:bg-ink hover:text-paper"
                        aria-label={`${t.bookWith} ${d.name}`}
                      >
                        {t.book} <ArrowRight className="size-4" aria-hidden />
                      </Link>
                    </div>
                  </article>
                </Reveal>
              );
            })}
            <li className="w-[76%] shrink-0 snap-start sm:w-[44%] md:w-auto lg:hidden">
              <Link href={localHref(lang, "/reservar")} className="group flex h-full min-h-[260px] flex-col justify-between rounded-[var(--radius-card)] bg-ink p-6 text-paper">
                <span className="text-[13px] text-paper/70">{t.noPref}</span>
                <span className="flex items-end justify-between gap-3 font-display text-[30px] leading-tight">
                  {t.firstAvail} <ArrowRight className="arrow mb-2 size-5 shrink-0" aria-hidden />
                </span>
              </Link>
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}
