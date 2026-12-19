import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { clinic, kpis, locations } from "@/data/clinic";
import { Wordmark } from "./Wordmark";

export function Hero() {
  return (
    <section aria-labelledby="hero-title" className="frame">
      {/* Fila meta + wordmark monumental */}
      <div className="grid grid-cols-2 border-b border-line md:grid-cols-4">
        {[
          ["01 / CLÍNICA", "text-ink"],
          [`Est. ${clinic.founded}`, "text-mute"],
          [`${locations.length} sedes · ${clinic.city}`, "text-mute hidden md:block"],
          ["Cita hoy disponible", "text-ink hidden md:flex"],
        ].map(([t, c], i) => (
          <div key={t} className={`label num items-center gap-2 px-5 py-3 md:px-6 ${i > 0 ? "border-l border-line" : ""} ${c}`}>
            {i === 3 ? <span className="inline-block size-1.5 rounded-full bg-accent" aria-hidden /> : null}
            {t}
          </div>
        ))}
      </div>
      <div className="border-b border-line px-5 pt-4 pb-2 md:px-6 md:pt-6">
        <Wordmark />
      </div>

      {/* Titular + foto */}
      <div className="grid grid-cols-1 lg:grid-cols-12">
        <div className="flex flex-col justify-between gap-10 border-b border-line px-5 py-10 md:px-8 md:py-14 lg:col-span-6 lg:border-r lg:border-b-0">
          <div>
            <h1 id="hero-title" className="font-display text-[52px] leading-[0.95] tracking-[-0.015em] text-balance md:text-[84px]">
              Odontología precisa, <em className="text-mute">explicada</em> con claridad.
            </h1>
            <p className="mt-6 max-w-[46ch] text-[17px] leading-relaxed text-ink-2">
              Diagnóstico por escrito, presupuesto cerrado antes de empezar y cita online en dos minutos. Sin letra pequeña.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link href="/reservar" className="btn btn-primary h-14 px-6 text-[15px]">
              Reservar primera visita <ArrowRight className="arrow size-4" />
            </Link>
            <Link href="/#precios" className="btn btn-ghost h-14 px-6 text-[15px]">
              Ver precios
            </Link>
          </div>
          <p className="flex items-center gap-2 text-[13px] text-mute">
            <ShieldCheck className="size-4" strokeWidth={1.5} aria-hidden /> Primera visita gratuita al iniciar tratamiento
          </p>
        </div>
        <figure className="relative min-h-[360px] border-b border-line lg:col-span-6 lg:border-b-0">
          <Image
            src="/img/hero-clinic.jpg"
            alt="Gabinete de la sede de Chamberí con sillón dental y luz natural"
            fill
            priority
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="object-cover"
          />
          <figcaption className="label absolute bottom-0 left-0 bg-paper px-4 py-3 text-ink">Sede Chamberí — Gabinete 02</figcaption>
        </figure>
      </div>

      {/* KPIs */}
      <dl className="grid grid-cols-2 gap-px border-t border-line bg-line lg:grid-cols-4">
        {kpis.map((k) => (
          <div key={k.label} className="bg-paper px-5 py-6 md:px-6 md:py-8">
            <dt className="sr-only">{k.label}</dt>
            <dd>
              <span className="num text-[44px] leading-none font-medium tracking-[-0.03em] md:text-[56px]">{k.value}</span>
              <span className="num ml-1 text-[18px] text-mute">{k.unit}</span>
              <p className="mt-3 text-[13px] text-ink-2">{k.label}</p>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
