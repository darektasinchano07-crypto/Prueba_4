"use client";

import Image from "next/image";
import { useCallback, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, ChevronsLeftRight, Info, Star } from "lucide-react";
import { getContent } from "@/data/content";
import type { Lang } from "@/lib/i18n";
import { SectionHead } from "./SectionHead";
import { Reveal } from "./Reveal";

/**
 * 04 · Sonrisas: comparador arrastrable + galería + testimonios.
 * El corte vive en la variable CSS `--cut` y se actualiza en el DOM durante
 * el arrastre (sin re-render por pointermove); React recibe el valor final.
 */
const T = {
  es: {
    label: "Sonrisas",
    titleA: "Resultados que se ven ",
    titleB: "naturales",
    aside: "Arrastra para comparar un caso tipo, mira la galería y lee lo que cuentan los pacientes.",
    before: "Antes",
    after: "Después",
    beforeAlt: "antes del tratamiento",
    afterAlt: "después del tratamiento",
    slider: "Posición del comparador",
    cut: (v: number) => `Corte al ${v} %`,
    cases: "Casos",
    disclaimer: "Simulación ilustrativa. Los resultados dependen de cada paciente y requieren una valoración clínica previa.",
    gallery: "Galería de sonrisas",
    galleryNote: "Fotos de ejemplo · sustituir por pacientes con consentimiento.",
    prev: "Anterior",
    next: "Siguiente",
    smileAlt: (tr: string) => `Sonrisa tras ${tr.toLowerCase()}`,
    stars: "5 de 5 estrellas",
    sample: "Testimonios de ejemplo para la demo. Sustituir por reseñas verificadas.",
  },
  en: {
    label: "Smiles",
    titleA: "Results that look ",
    titleB: "natural",
    aside: "Drag to compare a typical case, browse the gallery and read what patients say.",
    before: "Before",
    after: "After",
    beforeAlt: "before treatment",
    afterAlt: "after treatment",
    slider: "Comparison slider position",
    cut: (v: number) => `Split at ${v}%`,
    cases: "Cases",
    disclaimer: "Illustrative simulation. Results vary by patient and require a clinical assessment first.",
    gallery: "Smile gallery",
    galleryNote: "Sample photos · replace with consenting patients.",
    prev: "Previous",
    next: "Next",
    smileAlt: (tr: string) => `Smile after ${tr.toLowerCase()}`,
    stars: "5 out of 5 stars",
    sample: "Sample testimonials for the demo. Replace with verified reviews.",
  },
};
type Dict = (typeof T)["es"];

export function BeforeAfter({ lang }: { lang: Lang }) {
  const c = getContent(lang);
  const t = T[lang] as Dict;
  return (
    <section id="resultados" aria-labelledby="resultados-title" className="py-20 md:py-28">
      <div className="frame">
        <SectionHead
          id="resultados-title"
          index="04"
          label={t.label}
          title={
            <>
              {t.titleA}
              <span className="sunmark">{t.titleB}</span>.
            </>
          }
          aside={t.aside}
        />
        <Comparator t={t} results={c.results} />
        <Gallery t={t} smiles={c.smiles} />
        <Testimonials t={t} testimonials={c.testimonials} />
      </div>
    </section>
  );
}

type Result = { id: string; label: string; detail: string; image: string; focus: string };
type Smile = { image: string; treatment: string; detail: string; neighborhood: string };
type Testimonial = { name: string; place: string; treatment: string; text: string };

function Comparator({ t, results }: { t: Dict; results: readonly Result[] }) {
  const [active, setActive] = useState(results[0].id);
  const [value, setValue] = useState(50);
  const boxRef = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);
  const current = results.find((r) => r.id === active)!;

  const apply = useCallback((pct: number) => {
    const v = Math.min(100, Math.max(0, pct));
    boxRef.current?.style.setProperty("--cut", `${v}%`);
    return v;
  }, []);

  const fromPointer = (clientX: number) => {
    const rect = boxRef.current!.getBoundingClientRect();
    return apply(((clientX - rect.left) / rect.width) * 100);
  };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    dragging.current = true;
    e.currentTarget.dataset.dragging = "true";
    e.currentTarget.setPointerCapture(e.pointerId);
    fromPointer(e.clientX);
  };
  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragging.current) fromPointer(e.clientX);
  };
  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging.current) return;
    dragging.current = false;
    e.currentTarget.dataset.dragging = "false";
    setValue(Math.round(fromPointer(e.clientX)));
  };
  const onKeyDown = (e: React.KeyboardEvent) => {
    const step = e.shiftKey ? 10 : 2;
    let next: number | null = null;
    if (e.key === "ArrowLeft" || e.key === "ArrowDown") next = value - step;
    if (e.key === "ArrowRight" || e.key === "ArrowUp") next = value + step;
    if (e.key === "Home") next = 0;
    if (e.key === "End") next = 100;
    if (next === null) return;
    e.preventDefault();
    setValue(Math.round(apply(next)));
  };

  const imgStyle = { objectPosition: current.focus, transform: "scale(1.45)", transformOrigin: current.focus };

  return (
    <div className="mt-12 grid gap-6 md:mt-16 lg:grid-cols-12 lg:gap-8">
      <Reveal className="lg:col-span-8">
        <div
          ref={boxRef}
          className="compare relative aspect-[4/3] cursor-ew-resize overflow-hidden rounded-[var(--radius-panel)] bg-paper-2 shadow-[var(--shadow-lift)] select-none md:aspect-[16/10]"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
        >
          <Image
            key={`${current.id}-before`}
            src={current.image}
            alt={`${current.label}: ${t.beforeAlt}`}
            fill
            draggable={false}
            sizes="(min-width: 1024px) 60vw, 100vw"
            className="pointer-events-none object-cover [filter:sepia(0.55)_saturate(0.7)_brightness(0.9)_contrast(0.92)]"
            style={imgStyle}
          />
          <div className="after pointer-events-none absolute inset-0">
            <Image
              key={`${current.id}-after`}
              src={current.image}
              alt={`${current.label}: ${t.afterAlt}`}
              fill
              draggable={false}
              sizes="(min-width: 1024px) 60vw, 100vw"
              className="object-cover"
              style={imgStyle}
            />
          </div>
          <span className="pointer-events-none absolute top-4 left-4 rounded-full bg-card/90 px-3.5 py-1.5 text-[13px] backdrop-blur">{t.before}</span>
          <span className="pointer-events-none absolute top-4 right-4 rounded-full bg-accent px-3.5 py-1.5 text-[13px] text-accent-ink">{t.after}</span>

          <div className="handle pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 bg-card/90">
            <div
              role="slider"
              tabIndex={0}
              aria-label={t.slider}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={value}
              aria-valuetext={t.cut(value)}
              onKeyDown={onKeyDown}
              className="knob pointer-events-auto absolute top-1/2 left-1/2 grid size-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-card shadow-[var(--shadow-lift)]"
            >
              <ChevronsLeftRight className="size-5" aria-hidden />
            </div>
          </div>
        </div>
      </Reveal>

      <Reveal delay={120} className="flex flex-col gap-4 lg:col-span-4 lg:pt-10">
        <div role="tablist" aria-label={t.cases} className="flex flex-col gap-3">
          {results.map((r) => (
            <button
              key={r.id}
              role="tab"
              type="button"
              aria-selected={active === r.id}
              onClick={() => {
                setActive(r.id);
                setValue(50);
                apply(50);
              }}
              className="card flex items-center justify-between gap-4 px-5 py-4 text-left transition-colors aria-selected:border-ink aria-selected:bg-ink aria-selected:text-paper"
            >
              <span>
                <span className="block text-[17px] font-medium">{r.label}</span>
                <span className="num mt-0.5 block text-[13px] opacity-70">{r.detail}</span>
              </span>
              <span className="size-2.5 shrink-0 rounded-full bg-current opacity-30" aria-hidden />
            </button>
          ))}
        </div>
        <p className="flex gap-3 rounded-2xl bg-paper-2 p-4 text-[13px] leading-relaxed text-ink-2">
          <Info className="mt-0.5 size-4 shrink-0" strokeWidth={1.6} aria-hidden />
          {t.disclaimer}
        </p>
      </Reveal>
    </div>
  );
}

function Gallery({ t, smiles }: { t: Dict; smiles: readonly Smile[] }) {
  const trackRef = useRef<HTMLUListElement>(null);
  const scroll = (dir: 1 | -1) => {
    const el = trackRef.current;
    if (!el) return;
    const card = el.querySelector("li");
    el.scrollBy({ left: dir * ((card?.clientWidth ?? 300) + 16), behavior: "smooth" });
  };

  return (
    <div className="mt-24 md:mt-32">
      <div className="flex items-end justify-between gap-4">
        <Reveal>
          <h3 className="font-display text-[34px] leading-tight md:text-[44px]">{t.gallery}</h3>
          <p className="mt-1 text-[14px] text-mute">{t.galleryNote}</p>
        </Reveal>
        <div className="flex gap-2">
          <button type="button" onClick={() => scroll(-1)} aria-label={t.prev} className="grid size-12 place-items-center rounded-full border border-line bg-card transition-colors hover:border-ink">
            <ChevronLeft className="size-5" />
          </button>
          <button type="button" onClick={() => scroll(1)} aria-label={t.next} className="grid size-12 place-items-center rounded-full border border-line bg-card transition-colors hover:border-ink">
            <ChevronRight className="size-5" />
          </button>
        </div>
      </div>
      <ul
        ref={trackRef}
        tabIndex={0}
        aria-label={t.gallery}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") scroll(1);
          if (e.key === "ArrowLeft") scroll(-1);
        }}
        className="no-scrollbar -mx-5 mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-2 md:mx-0 md:px-0"
      >
        {smiles.map((s, i) => (
          <li key={s.image} className={`w-[72%] shrink-0 snap-start sm:w-[42%] lg:w-[23.5%] ${i % 2 ? "md:pt-10" : ""}`}>
            <figure className="group relative aspect-[4/5] overflow-hidden rounded-[var(--radius-card)] bg-paper-2">
              <Image src={s.image} alt={t.smileAlt(s.treatment)} fill sizes="(min-width: 1024px) 24vw, 72vw" className="object-cover transition-transform duration-700 ease-[var(--ease-out)] group-hover:scale-[1.04]" />
              <figcaption className="absolute inset-x-3 bottom-3 rounded-2xl bg-card/92 px-4 py-3 backdrop-blur">
                <p className="text-[15px] font-medium">{s.treatment}</p>
                <p className="num text-[13px] text-mute">
                  {s.detail} · {s.neighborhood}
                </p>
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Testimonials({ t, testimonials }: { t: Dict; testimonials: readonly Testimonial[] }) {
  return (
    <div className="mt-20 grid gap-5 md:mt-28 md:grid-cols-2 lg:grid-cols-4">
      {testimonials.map((it, i) => (
        <Reveal as="article" key={it.name} delay={i * 80} className={`card flex flex-col p-6 ${i % 2 ? "lg:mt-10" : ""}`}>
          <div className="flex gap-0.5 text-accent" aria-label={t.stars}>
            {Array.from({ length: 5 }).map((_, k) => (
              <Star key={k} className="size-4 fill-current" aria-hidden />
            ))}
          </div>
          <blockquote className="mt-4 flex-1 font-display text-[22px] leading-snug">“{it.text}”</blockquote>
          <footer className="mt-6 flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-full bg-paper-2 text-[14px] font-medium text-accent-deep" aria-hidden>
              {it.name.charAt(0)}
            </span>
            <span className="text-[14px] leading-tight">
              <span className="block font-medium">{it.name}</span>
              <span className="text-mute">
                {it.place} · {it.treatment}
              </span>
            </span>
          </footer>
        </Reveal>
      ))}
      <p className="text-[13px] text-mute md:col-span-2 lg:col-span-4">{t.sample}</p>
    </div>
  );
}
