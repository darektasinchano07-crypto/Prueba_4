"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, Car, MapPin, MessageCircle, Navigation, Phone, TrainFront } from "lucide-react";
import type { Location, Weekday } from "@/data/clinic";
import { closedLabel, formatTime, getContent, summarizeHours } from "@/data/content";
import { localHref, type Lang } from "@/lib/i18n";
import { SectionHead } from "./SectionHead";
import { Reveal } from "./Reveal";

const tel = (p: string) => `tel:+1${p.replace(/\D/g, "")}`;

/** Hora actual en Los Ángeles, sea cual sea la zona del visitante. */
function laNow() {
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: "America/Los_Angeles", weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date());
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  const day = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(get("weekday")) as Weekday;
  return { day, mins: Number(get("hour")) * 60 + Number(get("minute")) };
}

const T = {
  es: {
    closedToday: "Hoy cerrado",
    opensAt: (t: string) => `Abre hoy a las ${t}`,
    closedNow: "Cerrado por hoy",
    openNow: (t: string) => `Abierto ahora · cierra a las ${t}`,
    label: "Sedes",
    titleA: "Tres clínicas, del Eastside ",
    titleB: "a la playa",
    aside: "Mismo equipo, mismos precios y una sola historia clínica. Parking validado en todas las sedes.",
    open: "Abierto",
    closed: "Cerrado",
    laTime: "(hora de LA)",
    hours: "Horario",
    today: "hoy",
    directions: "Cómo llegar",
    book: "Reservar aquí",
    ocean: "Océano Pacífico",
    mapNote: "Los Ángeles · mapa ilustrativo",
    see: "Ver",
    selected: "Sede seleccionada",
  },
  en: {
    closedToday: "Closed today",
    opensAt: (t: string) => `Opens today at ${t}`,
    closedNow: "Closed for today",
    openNow: (t: string) => `Open now · closes at ${t}`,
    label: "Locations",
    titleA: "Three clinics, from the Eastside ",
    titleB: "to the beach",
    aside: "Same team, same prices and one shared patient record. Validated parking at every office.",
    open: "Open",
    closed: "Closed",
    laTime: "(LA time)",
    hours: "Hours",
    today: "today",
    directions: "Directions",
    book: "Book here",
    ocean: "Pacific Ocean",
    mapNote: "Los Angeles · illustrative map",
    see: "See",
    selected: "Selected office",
  },
};
type Dict = (typeof T)["es"];

function openStatus(loc: Location, now: { day: Weekday; mins: number }, t: Dict) {
  const h = loc.hours[now.day];
  if (!h) return { open: false, text: t.closedToday };
  const [o, c] = h.map((t) => {
    const [hh, mm] = t.split(":").map(Number);
    return hh * 60 + mm;
  });
  if (now.mins < o) return { open: false, text: t.opensAt(formatTime(h[0])) };
  if (now.mins >= c) return { open: false, text: t.closedNow };
  return { open: true, text: t.openNow(formatTime(h[1])) };
}

export function Locations({ lang }: { lang: Lang }) {
  const { locations, weekdayNames } = getContent(lang);
  const t = T[lang] as Dict;
  const [activeId, setActiveId] = useState(locations[0].id);
  const [now, setNow] = useState<{ day: Weekday; mins: number } | null>(null);
  const active = locations.find((l) => l.id === activeId)!;

  useEffect(() => {
    setNow(laNow());
    const t = setInterval(() => setNow(laNow()), 60_000);
    return () => clearInterval(t);
  }, []);

  const status = now ? openStatus(active, now, t) : null;

  return (
    <section id="sedes" aria-labelledby="sedes-title" className="py-20 md:py-28">
      <div className="frame">
        <SectionHead
          id="sedes-title"
          index="07"
          label={t.label}
          title={
            <>
              {t.titleA}
              <span className="sunmark">{t.titleB}</span>.
            </>
          }
          aside={t.aside}
        />

        <div className="mt-12 grid gap-6 md:mt-16 lg:grid-cols-12 lg:gap-8">
          {/* Selector + ficha */}
          <Reveal className="flex flex-col gap-4 lg:col-span-5">
            <div role="tablist" aria-label={t.label} className="flex gap-1 rounded-full bg-paper-2 p-1">
              {locations.map((l) => (
                <button
                  key={l.id}
                  role="tab"
                  type="button"
                  id={`tab-${l.id}`}
                  aria-selected={l.id === activeId}
                  aria-controls="sede-panel"
                  onClick={() => setActiveId(l.id)}
                  className="h-11 flex-1 rounded-full px-2 text-[13px] whitespace-nowrap sm:text-[14px] text-ink-2 transition-[background-color,color,box-shadow] duration-200 aria-selected:bg-card aria-selected:text-ink aria-selected:shadow-[var(--shadow-soft)]"
                >
                  {l.district}
                </button>
              ))}
            </div>

            <div id="sede-panel" role="tabpanel" aria-labelledby={`tab-${active.id}`} key={active.id} className="card rise flex flex-1 flex-col p-6 md:p-7">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-[22px] font-medium">{active.name}</h3>
                  <p className="mt-1 text-[15px] text-ink-2">
                    {active.address}, {active.postalCode}
                  </p>
                </div>
                <span
                  className={`pill shrink-0 ${status?.open ? "bg-sea/10 text-sea" : "text-ink-2"}`}
                  aria-live="polite"
                >
                  <span className={`size-1.5 rounded-full ${status?.open ? "bg-sea" : "bg-warn"}`} aria-hidden />
                  {status ? (status.open ? t.open : t.closed) : "…"}
                </span>
              </div>
              {status ? <p className="mt-2 text-[13px] text-mute">{status.text} {t.laTime}</p> : null}

              <ul className="mt-5 space-y-2 text-[14px] text-ink-2">
                <li className="flex items-center gap-2.5">
                  <TrainFront className="size-4 shrink-0" strokeWidth={1.6} aria-hidden /> {active.transit}
                </li>
                <li className="flex items-center gap-2.5">
                  <Car className="size-4 shrink-0" strokeWidth={1.6} aria-hidden /> {active.parking}
                </li>
              </ul>

              <table className="num mt-6 w-full text-[14px]">
                <caption className="mb-2 text-left text-[12px] font-medium text-mute">{t.hours}</caption>
                <tbody>
                  {([1, 2, 3, 4, 5, 6, 0] as Weekday[]).map((d) => {
                    const h = active.hours[d];
                    const isToday = d === now?.day;
                    return (
                      <tr key={d} className={isToday ? "bg-sun/20" : ""}>
                        <th scope="row" className="rounded-l-lg py-1.5 pl-3 text-left font-normal">
                          {weekdayNames[d]}
                          {isToday ? <span className="ml-2 text-[12px] font-medium text-accent-deep">{t.today}</span> : null}
                        </th>
                        <td className={`rounded-r-lg py-1.5 pr-3 text-right ${h ? "" : "text-mute"}`}>{h ? `${formatTime(h[0])} – ${formatTime(h[1])}` : closedLabel(lang)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              <div className="mt-6 grid grid-cols-1 gap-2 min-[420px]:grid-cols-2 [&>*]:whitespace-nowrap">
                <a href={tel(active.phone)} className="btn btn-ghost num h-11 text-[14px]">
                  <Phone className="size-4" strokeWidth={1.6} aria-hidden /> {active.phone}
                </a>
                <a href={`https://wa.me/${active.whatsapp}`} target="_blank" rel="noreferrer" className="btn btn-ghost h-11 text-[14px]">
                  <MessageCircle className="size-4" strokeWidth={1.6} aria-hidden /> WhatsApp
                </a>
                <a href={active.mapsUrl} target="_blank" rel="noreferrer" className="btn btn-ghost h-11 text-[14px]">
                  <Navigation className="size-4" strokeWidth={1.6} aria-hidden /> {t.directions}
                </a>
                <Link href={localHref(lang, `/reservar?sede=${active.id}`)} className="btn btn-primary group h-11 text-[14px]">
                  {t.book} <ArrowRight className="arrow size-4" aria-hidden />
                </Link>
              </div>
            </div>
          </Reveal>

          {/* Mapa */}
          <Reveal delay={120} className="lg:col-span-7 lg:mt-14">
            <CityMap lang={lang} t={t} locations={locations} activeId={activeId} onSelect={setActiveId} />
          </Reveal>
        </div>
      </div>
    </section>
  );
}

function CityMap({
  lang,
  t,
  locations,
  activeId,
  onSelect,
}: {
  lang: Lang;
  t: Dict;
  locations: readonly Location[];
  activeId: string;
  onSelect: (id: string) => void;
}) {
  const active = locations.find((l) => l.id === activeId)!;
  const flipX = active.map.x > 50;

  return (
    <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[var(--radius-panel)] bg-card shadow-[var(--shadow-soft)]">
      <svg viewBox="0 0 100 75" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full" aria-hidden="true">
        <defs>
          <linearGradient id="sea" x1="0" x2="1">
            <stop offset="0" stopColor="#cfe3e1" />
            <stop offset="1" stopColor="#e3efed" />
          </linearGradient>
          <radialGradient id="sunspot" cx="0.85" cy="0.1" r="0.6">
            <stop offset="0" stopColor="var(--color-sun)" stopOpacity="0.35" />
            <stop offset="1" stopColor="var(--color-sun)" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="100" height="75" fill="var(--color-paper)" />
        <rect width="100" height="75" fill="url(#sunspot)" />
        {/* Océano Pacífico y costa */}
        <path d="M0 0 H6 C9 18 4 34 9 50 C12 60 6 68 10 75 H0 Z" fill="url(#sea)" />
        <path d="M6 0 C9 18 4 34 9 50 C12 60 6 68 10 75" fill="none" stroke="#b9d3d0" strokeWidth="0.4" />
        {/* Colinas */}
        <path d="M30 4 C40 0 55 2 66 10 C58 14 44 12 30 4 Z" fill="var(--color-paper-2)" />
        <path d="M60 52 C70 48 78 54 76 62 C68 64 62 60 60 52 Z" fill="var(--color-paper-2)" />
        {/* Calles */}
        <g stroke="var(--color-line)" strokeWidth="0.3" fill="none" strokeLinecap="round">
          <path d="M8 30 C30 28 60 26 98 24" />
          <path d="M8 46 C35 44 62 42 98 40" />
          <path d="M12 62 C40 58 70 56 98 54" />
          <path d="M40 4 L38 74" />
          <path d="M66 6 L64 74" />
        </g>
        {/* Autopistas */}
        <g fill="none" strokeLinecap="round" strokeWidth="0.9">
          <path d="M10 66 C35 62 60 60 98 58" stroke="var(--color-sun)" />
          <path d="M28 0 C27 25 29 50 26 75" stroke="var(--color-sun)" />
          <path d="M44 20 C58 26 72 34 92 56" stroke="var(--color-sun)" />
        </g>
        <g fontSize="2" fill="var(--color-mute)" fontFamily="var(--font-sans)">
          <text x="13" y="69.5">I-10</text>
          <text x="29.5" y="10">I-405</text>
          <text x="58" y="34">US-101</text>
          <text x="84" y="64">Downtown</text>
          <text x="1.5" y="40" transform="rotate(-90 3 40)" fill="#7fa7a3">
            {t.ocean}
          </text>
        </g>
      </svg>

      <p className="absolute top-4 left-14 rounded-full bg-card/90 px-3 py-1 text-[12px] text-mute backdrop-blur">{t.mapNote}</p>

      {locations.map((l) => {
        const isActive = l.id === activeId;
        return (
          <button
            key={l.id}
            type="button"
            onClick={() => onSelect(l.id)}
            aria-label={`${t.see} ${l.name}`}
            aria-pressed={isActive}
            className="group absolute z-10 -translate-x-1/2 -translate-y-full"
            style={{ left: `${l.map.x}%`, top: `${l.map.y}%` }}
          >
            {isActive ? <span className="absolute top-full left-1/2 size-8 -translate-x-1/2 -translate-y-1/2 animate-ping rounded-full bg-accent/25 motion-reduce:hidden" aria-hidden /> : null}
            <span
              className={`relative flex items-center gap-1.5 rounded-full px-3 py-1.5 whitespace-nowrap text-[12px] font-medium shadow-[var(--shadow-soft)] transition-[background-color,color,scale] duration-200 group-hover:scale-105 ${
                isActive ? "bg-accent text-accent-ink" : "bg-card text-ink"
              }`}
            >
              <MapPin className="size-3.5" aria-hidden />
              {l.district}
            </span>
            <span className={`mx-auto block h-2.5 w-0.5 ${isActive ? "bg-accent" : "bg-ink/40"}`} />
          </button>
        );
      })}

      <div
        key={active.id}
        className={`rise absolute bottom-4 hidden w-[min(270px,calc(100%-2rem))] rounded-2xl bg-card p-4 shadow-[var(--shadow-lift)] lg:block ${flipX ? "left-4" : "right-4"}`}
      >
        <p className="text-[12px] font-medium text-accent-deep">{t.selected}</p>
        <p className="mt-0.5 text-[16px] font-medium">{active.name}</p>
        <p className="text-[13px] text-ink-2">{active.address}</p>
        <ul className="num mt-3 space-y-0.5 text-[12px] text-ink-2">
          {summarizeHours(active.hours, lang).map((r) => (
            <li key={r.days} className="flex justify-between gap-3">
              <span>{r.days}</span>
              <span>{r.time}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
