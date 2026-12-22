"use client";

import Image from "next/image";
import { useId, useState } from "react";
import { MessageCircle, Phone, Plus } from "lucide-react";
import { getContent } from "@/data/content";
import type { Lang } from "@/lib/i18n";
import { SectionHead } from "./SectionHead";
import { Reveal } from "./Reveal";

const tel = (p: string) => `tel:+1${p.replace(/\D/g, "")}`;

const T = {
  es: {
    label: "Preguntas",
    title: "Respuestas cortas, sin letra pequeña.",
    missing: "¿Tu duda no está aquí?",
    reception: "Recepción responde de lunes a sábado.",
    ask: "Preguntar al asistente",
  },
  en: {
    label: "Questions",
    title: "Short answers, no fine print.",
    missing: "Don't see your question?",
    reception: "Our front desk answers Monday to Saturday.",
    ask: "Ask the assistant",
  },
};

export function Faq({ lang }: { lang: Lang }) {
  const { clinic, dentists, faqs } = getContent(lang);
  const t = T[lang];
  const [open, setOpen] = useState<number | null>(0);
  const base = useId();

  return (
    <section id="faq" aria-labelledby="faq-title" className="py-20 md:py-28">
      <div className="frame grid gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-28">
            <SectionHead id="faq-title" index="06" label={t.label} title={t.title} layout="stack" />
            <Reveal delay={100} className="card mt-10 p-6 md:p-7">
              <div className="flex -space-x-2">
                {dentists.slice(2, 5).map((d) => (
                  <span key={d.id} className="relative size-10 overflow-hidden rounded-full border-2 border-card bg-paper-2">
                    <Image src={d.image} alt="" fill sizes="40px" className="object-cover object-top" />
                  </span>
                ))}
              </div>
              <p className="mt-4 text-[17px] font-medium">{t.missing}</p>
              <p className="mt-1 text-[15px] text-ink-2">
                {t.reception} {clinic.languages}.
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                <a href={tel(clinic.mainPhone)} className="btn btn-ghost num h-11">
                  <Phone className="size-4" strokeWidth={1.6} aria-hidden /> {clinic.mainPhone}
                </a>
                <button type="button" onClick={() => window.dispatchEvent(new Event("alvea:assistant"))} className="btn btn-primary h-11">
                  <MessageCircle className="size-4" aria-hidden /> {t.ask}
                </button>
              </div>
            </Reveal>
          </div>
        </div>

        <ul className="flex flex-col gap-3 lg:col-span-7 lg:pt-24">
          {faqs.map((f, i) => {
            const isOpen = open === i;
            const btn = `${base}-b${i}`;
            const panel = `${base}-p${i}`;
            return (
              <Reveal as="li" key={f.q} delay={i * 50}>
                <div className={`rounded-[1.4rem] border transition-colors duration-300 ${isOpen ? "border-line bg-card shadow-[var(--shadow-soft)]" : "border-transparent bg-paper-2/70 hover:bg-paper-2"}`}>
                  <h3>
                    <button
                      id={btn}
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panel}
                      onClick={() => setOpen(isOpen ? null : i)}
                      className="flex w-full items-center gap-4 px-5 py-5 text-left md:px-7"
                    >
                      <span className="num text-[13px] text-accent-deep">{String(i + 1).padStart(2, "0")}</span>
                      <span className="flex-1 text-[18px] font-medium md:text-[19px]">{f.q}</span>
                      <span className={`grid size-9 shrink-0 place-items-center rounded-full transition-[background-color,rotate] duration-300 ease-[var(--ease-out)] ${isOpen ? "rotate-45 bg-ink text-paper" : "bg-card"}`}>
                        <Plus className="size-4" aria-hidden />
                      </span>
                    </button>
                  </h3>
                  <div
                    id={panel}
                    role="region"
                    aria-labelledby={btn}
                    className={`grid transition-[grid-template-rows] duration-300 ease-[var(--ease-out)] ${isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
                  >
                    <div className="overflow-hidden" inert={!isOpen}>
                      <p className="max-w-[60ch] px-5 pb-6 pl-[3.4rem] text-[16px] leading-relaxed text-ink-2 md:px-7 md:pl-[4.1rem]">{f.a}</p>
                    </div>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
