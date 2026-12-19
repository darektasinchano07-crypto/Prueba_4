import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { formatPrice, services } from "@/data/clinic";
import { SectionHead } from "./SectionHead";

export function Services() {
  return (
    <section id="servicios" aria-labelledby="servicios-title" className="frame border-t border-line">
      <SectionHead
        id="servicios-title"
        index="02"
        label="Servicios"
        title="Tratamientos con precio de salida visible."
        aside={<>Cada precio es «desde». El importe final queda cerrado por escrito en tu primera visita.</>}
      />
      <ul className="grid grid-cols-1 gap-px bg-line sm:grid-cols-2 lg:grid-cols-3">
        {services.map((s, i) => (
          <li key={s.id} className="group flex flex-col bg-paper">
            <div className="relative aspect-[16/10] overflow-hidden border-b border-line">
              <Image
                src={s.image}
                alt=""
                fill
                sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                className="object-cover transition-transform duration-500 ease-[var(--ease-out)] group-hover:scale-[1.03]"
              />
              <span className="label num absolute top-0 left-0 bg-paper px-3 py-2">S.{String(i + 1).padStart(2, "0")}</span>
              <span className="label absolute top-0 right-0 bg-ink px-3 py-2 text-paper">{s.tag}</span>
            </div>
            <div className="flex flex-1 flex-col px-5 pt-5 md:px-6">
              <h3 className="text-[22px] font-medium tracking-[-0.01em]">{s.name}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-ink-2">{s.description}</p>
            </div>
            <dl className="num mt-5 grid grid-cols-3 border-y border-line text-[13px]">
              <div className="px-5 py-3 md:px-6">
                <dt className="label text-mute">Duración</dt>
                <dd className="mt-1 text-[15px]">{s.durationMin} min</dd>
              </div>
              <div className="border-l border-line px-4 py-3">
                <dt className="label text-mute">Desde</dt>
                <dd className="mt-1 text-[15px] font-medium">{formatPrice(s.priceFrom)}</dd>
              </div>
              <div className="border-l border-line px-4 py-3">
                <dt className="label text-mute">Cuota</dt>
                <dd className="mt-1 text-[15px]">{s.monthlyFrom ? `${s.monthlyFrom} €/mes` : "—"}</dd>
              </div>
            </dl>
            <p className="px-5 py-3 text-[13px] text-mute md:px-6">{s.financingNote}</p>
            <Link
              href={`/reservar?servicio=${s.id}`}
              className="mt-auto flex items-center justify-between border-t border-line px-5 py-4 text-[14px] font-medium transition-colors hover:bg-ink hover:text-paper md:px-6"
              aria-label={`Reservar ${s.name}`}
            >
              Reservar este servicio
              <ArrowRight className="size-4" aria-hidden />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
