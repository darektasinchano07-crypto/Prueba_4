"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { dentists, services } from "@/data/clinic";
import { SectionHead } from "./SectionHead";

const filters = [{ id: "all", name: "Todo el equipo" }, ...services.filter((s) => s.id !== "primera-visita").map((s) => ({ id: s.id, name: s.name }))];

export function Team() {
  const [filter, setFilter] = useState("all");

  return (
    <section id="equipo" aria-labelledby="equipo-title" className="frame border-t border-line">
      <SectionHead
        id="equipo-title"
        index="03"
        label="Equipo"
        title="Cinco especialistas. Un mismo criterio."
        aside={<>Elige a tu dentista o deja que te asignemos el primero disponible para tu tratamiento.</>}
      />

      <div role="group" aria-label="Filtrar por tratamiento" className="flex gap-px overflow-x-auto border-b border-line bg-line [scrollbar-width:none]">
        {filters.map((f) => (
          <button
            key={f.id}
            type="button"
            aria-pressed={filter === f.id}
            onClick={() => setFilter(f.id)}
            className="shrink-0 bg-paper px-5 py-3 text-[13px] whitespace-nowrap text-ink-2 transition-colors aria-pressed:bg-ink aria-pressed:text-paper md:px-6"
          >
            {f.name}
          </button>
        ))}
        <span aria-hidden className="flex-1 bg-paper" />
      </div>

      <ul className="grid grid-cols-2 gap-px bg-line md:grid-cols-3 lg:grid-cols-5">
        {dentists.map((d) => {
          const match = filter === "all" || d.serviceIds.includes(filter);
          return (
            <li key={d.id} className={`group flex flex-col bg-paper transition-opacity duration-200 ${match ? "" : "opacity-35"}`}>
              <div className="relative aspect-[4/5] overflow-hidden border-b border-line bg-paper-2">
                <Image
                  src={d.image}
                  alt={`Retrato de ${d.name}`}
                  fill
                  sizes="(min-width: 1024px) 20vw, (min-width: 768px) 33vw, 50vw"
                  className="object-cover grayscale transition-[filter] duration-300 group-hover:grayscale-0"
                />
                <span className="label num absolute bottom-0 left-0 bg-paper px-3 py-2">{d.years} años</span>
              </div>
              <div className="flex flex-1 flex-col gap-1 px-4 py-4 md:px-5">
                <span className="label text-mute">{d.role}</span>
                <h3 className="text-[17px] font-medium leading-snug">{d.name}</h3>
                <p className="text-[14px] text-ink-2">{d.specialty}</p>
                <p className="label num mt-2 text-mute">
                  {d.license} · {d.languages.join(" ")}
                </p>
              </div>
              <Link
                href={`/reservar?dentista=${d.id}${filter !== "all" && match ? `&servicio=${filter}` : ""}`}
                tabIndex={match ? 0 : -1}
                className="flex items-center justify-between border-t border-line px-4 py-3 text-[13px] font-medium transition-colors hover:bg-ink hover:text-paper md:px-5"
                aria-label={`Pedir cita con ${d.name}`}
              >
                Pedir cita <ArrowRight className="size-4" aria-hidden />
              </Link>
            </li>
          );
        })}
        <li className="flex flex-col justify-between bg-ink p-4 text-paper md:p-5 lg:hidden">
          <span className="label opacity-70">Sin preferencia</span>
          <Link href="/reservar" className="flex items-end justify-between gap-2 text-[17px] font-medium leading-snug">
            Primer dentista disponible <ArrowRight className="size-4 shrink-0" aria-hidden />
          </Link>
        </li>
      </ul>
    </section>
  );
}
