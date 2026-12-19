"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, MapPin, MessageCircle, Navigation, Phone, TrainFront } from "lucide-react";
import { locations, summarizeHours, weekdayNames, type Location, type Weekday } from "@/data/clinic";
import { SectionHead } from "./SectionHead";

function openStatus(loc: Location, now: Date) {
  const h = loc.hours[now.getDay() as Weekday];
  if (!h) return { open: false, text: "Hoy cerrado" };
  const mins = now.getHours() * 60 + now.getMinutes();
  const [o, c] = h.map((t) => {
    const [hh, mm] = t.split(":").map(Number);
    return hh * 60 + mm;
  });
  if (mins < o) return { open: false, text: `Abre hoy a las ${h[0]}` };
  if (mins >= c) return { open: false, text: "Cerrado por hoy" };
  return { open: true, text: `Abierto · cierra a las ${h[1]}` };
}

export function Locations() {
  const [activeId, setActiveId] = useState(locations[0].id);
  const [now, setNow] = useState<Date | null>(null);
  const active = locations.find((l) => l.id === activeId)!;

  useEffect(() => {
    setNow(new Date());
    const t = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(t);
  }, []);

  const today = now?.getDay();

  return (
    <section id="sedes" aria-labelledby="sedes-title" className="frame border-t border-line">
      <SectionHead
        id="sedes-title"
        index="07"
        label="Sedes"
        title="Tres clínicas en Madrid."
        aside={<>Mismo equipo, mismos precios y misma historia clínica en las tres sedes.</>}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Selector + ficha */}
        <div className="flex flex-col border-b border-line lg:col-span-5 lg:border-r lg:border-b-0">
          <div role="tablist" aria-label="Sedes" className="grid grid-cols-3 gap-px border-b border-line bg-line">
            {locations.map((l) => (
              <button
                key={l.id}
                role="tab"
                type="button"
                id={`tab-${l.id}`}
                aria-selected={l.id === activeId}
                aria-controls="sede-panel"
                onClick={() => setActiveId(l.id)}
                className="bg-paper px-3 py-4 text-[14px] transition-colors aria-selected:bg-ink aria-selected:text-paper md:px-5"
              >
                {l.district}
              </button>
            ))}
          </div>

          <div id="sede-panel" role="tabpanel" aria-labelledby={`tab-${active.id}`} className="flex flex-1 flex-col">
            <div className="border-b border-line px-5 py-5 md:px-6">
              <h3 className="text-[22px] font-medium">{active.name}</h3>
              <p className="mt-1 text-[15px] text-ink-2">
                {active.address}, {active.postalCode}
              </p>
              <p className="mt-3 flex items-center gap-2 text-[13px] text-ink-2">
                <TrainFront className="size-4" strokeWidth={1.5} aria-hidden /> {active.transit}
              </p>
              <p className="mt-3 flex items-center gap-2 text-[13px]" aria-live="polite">
                {now ? (
                  <>
                    <span className={`inline-block size-2 rounded-full ${openStatus(active, now).open ? "bg-ok" : "bg-warn"}`} aria-hidden />
                    {openStatus(active, now).text}
                  </>
                ) : (
                  <span className="text-mute">Consultando horario…</span>
                )}
              </p>
            </div>

            <table className="num w-full text-[14px]">
              <caption className="label border-b border-line px-5 py-3 text-left text-mute md:px-6">Horario</caption>
              <tbody>
                {([1, 2, 3, 4, 5, 6, 0] as Weekday[]).map((d) => {
                  const h = active.hours[d];
                  const isToday = d === today;
                  return (
                    <tr key={d} className={`border-b border-line ${isToday ? "bg-paper-2" : ""}`}>
                      <th scope="row" className="px-5 py-2.5 text-left font-normal md:px-6">
                        {weekdayNames[d]}
                        {isToday ? <span className="label ml-2 text-accent">Hoy</span> : null}
                      </th>
                      <td className={`px-5 py-2.5 text-right md:px-6 ${h ? "" : "text-mute"}`}>{h ? `${h[0]} – ${h[1]}` : "Cerrado"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            <div className="grid grid-cols-2 gap-px border-b border-line bg-line">
              <a href={`tel:${active.phone.replace(/\s/g, "")}`} className="num flex items-center gap-2 bg-paper px-5 py-4 text-[14px] hover:bg-paper-2 md:px-6">
                <Phone className="size-4" strokeWidth={1.5} aria-hidden /> {active.phone}
              </a>
              <a
                href={`https://wa.me/${active.whatsapp}`}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 bg-paper px-5 py-4 text-[14px] hover:bg-paper-2 md:px-6"
              >
                <MessageCircle className="size-4" strokeWidth={1.5} aria-hidden /> WhatsApp
              </a>
            </div>
            <div className="mt-auto grid grid-cols-1 gap-px bg-line sm:grid-cols-2">
              <a href={active.mapsUrl} target="_blank" rel="noreferrer" className="flex items-center justify-between bg-paper px-5 py-4 text-[14px] font-medium hover:bg-ink hover:text-paper md:px-6">
                Cómo llegar <Navigation className="size-4" aria-hidden />
              </a>
              <Link
                href={`/reservar?sede=${active.id}`}
                className="flex items-center justify-between bg-ink px-5 py-4 text-[14px] font-medium text-paper hover:bg-accent md:px-6"
              >
                Reservar aquí <ArrowRight className="size-4" aria-hidden />
              </Link>
            </div>
          </div>
        </div>

        {/* Mapa */}
        <div className="relative lg:col-span-7">
          <CityMap activeId={activeId} onSelect={setActiveId} />
        </div>
      </div>
    </section>
  );
}

function CityMap({ activeId, onSelect }: { activeId: string; onSelect: (id: string) => void }) {
  const active = locations.find((l) => l.id === activeId)!;
  // El callout se ancla a la esquina inferior opuesta al pin para no taparlo.
  const flipX = active.map.x > 50;

  return (
    <div className="relative aspect-[4/3] h-full min-h-[380px] w-full overflow-hidden bg-card">
      <svg viewBox="0 0 100 75" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full" aria-hidden="true">
        <defs>
          <pattern id="grid" width="5" height="5" patternUnits="userSpaceOnUse">
            <path d="M5 0H0V5" fill="none" stroke="var(--color-line)" strokeWidth="0.12" />
          </pattern>
        </defs>
        <rect width="100" height="75" fill="url(#grid)" />
        {/* Parques */}
        <path d="M74 62 L92 60 L94 75 L72 75 Z" fill="var(--color-paper-2)" />
        <path d="M8 6 L22 4 L24 16 L10 18 Z" fill="var(--color-paper-2)" />
        {/* Calles secundarias */}
        <g stroke="var(--color-line)" strokeWidth="0.35" fill="none">
          <path d="M0 28 L100 24" />
          <path d="M0 48 L100 44" />
          <path d="M0 66 L100 62" />
          <path d="M30 0 L26 75" />
          <path d="M80 0 L82 75" />
          <path d="M10 75 L44 0" />
          <path d="M44 75 L92 0" />
        </g>
        {/* Avenidas */}
        <g stroke="var(--color-ink)" strokeWidth="0.5" fill="none" opacity="0.7">
          <path d="M55 0 L52 75" />
          <path d="M0 40 C30 38 60 36 100 34" />
          <path d="M12 0 C18 30 14 50 20 75" strokeDasharray="1.2 0.8" />
        </g>
        <text x="56" y="6" fontSize="1.8" fill="var(--color-mute)" fontFamily="var(--font-mono)" letterSpacing="0.2">P.º DE LA CASTELLANA</text>
        <text x="8" y="38.6" fontSize="1.8" fill="var(--color-mute)" fontFamily="var(--font-mono)" letterSpacing="0.2">C/ ALCALÁ – GÉNOVA</text>
        <text x="76" y="70" fontSize="1.8" fill="var(--color-mute)" fontFamily="var(--font-mono)" letterSpacing="0.2">RETIRO</text>
      </svg>

      <p className="label absolute top-0 left-0 border-r border-b border-line bg-paper px-3 py-2 text-mute">Madrid · Mapa ilustrativo</p>

      {locations.map((l, i) => {
        const isActive = l.id === activeId;
        return (
          <button
            key={l.id}
            type="button"
            onClick={() => onSelect(l.id)}
            aria-label={`Ver ${l.name}`}
            aria-pressed={isActive}
            className="absolute z-10 -translate-x-1/2 -translate-y-full"
            style={{ left: `${l.map.x}%`, top: `${l.map.y}%` }}
          >
            <span
              className={`flex items-center gap-1.5 px-2 py-1 text-[12px] transition-colors duration-200 ${isActive ? "bg-accent text-accent-ink" : "bg-ink text-paper hover:bg-ink-2"}`}
            >
              <MapPin className="size-3.5" aria-hidden />
              <span className="num">0{i + 1}</span>
            </span>
            <span className={`mx-auto block h-3 w-px ${isActive ? "bg-accent" : "bg-ink"}`} />
          </button>
        );
      })}

      {/* Callout */}
      <div
        key={active.id}
        className={`rise absolute bottom-4 hidden lg:block w-[min(260px,calc(100%-2rem))] border border-ink bg-paper p-4 shadow-[6px_6px_0_0_var(--color-ink)] ${flipX ? "left-4" : "right-4"}`}
      >
        <p className="label text-accent">Sede seleccionada</p>
        <p className="mt-1 text-[16px] font-medium">{active.name}</p>
        <p className="mt-1 text-[13px] text-ink-2">{active.address}</p>
        <ul className="num mt-3 space-y-0.5 text-[12px] text-ink-2">
          {summarizeHours(active.hours).map((r) => (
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
