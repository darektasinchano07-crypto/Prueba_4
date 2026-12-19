import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Clock, MessageCircle } from "lucide-react";
import { formatPrice, services } from "@/data/clinic";
import { SectionHead } from "./SectionHead";
import { Reveal } from "./Reveal";

export function Services() {
  return (
    <section id="servicios" aria-labelledby="servicios-title" className="py-20 md:py-28">
      <div className="frame">
        <SectionHead
          id="servicios-title"
          index="02"
          label="Servicios"
          title={
            <>
              Tratamientos con el precio <span className="sunmark">a la vista</span>.
            </>
          }
          aside={<>Cada precio es «desde». El importe final, y tu copago si tienes seguro, queda cerrado por escrito en la primera visita.</>}
        />

        <ul className="mt-12 grid gap-5 sm:grid-cols-2 md:mt-16 lg:grid-cols-3 lg:gap-6">
          {services.map((s, i) => {
            const featured = i === 0;
            return (
              <Reveal as="li" key={s.id} delay={(i % 3) * 80} className={featured ? "sm:col-span-2" : ""}>
                <Link
                  href={`/reservar?servicio=${s.id}`}
                  aria-label={`Reservar ${s.name}`}
                  className={`card lift group flex h-full flex-col overflow-hidden p-2 ${featured ? "md:flex-row" : ""}`}
                >
                  <div className={`relative overflow-hidden rounded-[1.4rem] bg-paper-2 ${featured ? "aspect-[16/10] md:aspect-auto md:w-[55%]" : "aspect-[16/10]"}`}>
                    <Image
                      src={s.image}
                      alt=""
                      fill
                      sizes={featured ? "(min-width: 1024px) 40vw, 100vw" : "(min-width: 1024px) 30vw, (min-width: 640px) 50vw, 100vw"}
                      className="object-cover transition-transform duration-700 ease-[var(--ease-out)] group-hover:scale-[1.04]"
                    />
                    <span className="absolute top-3 left-3 rounded-full bg-card/90 px-3 py-1 text-[12px] font-medium backdrop-blur">{s.tag}</span>
                  </div>
                  <div className={`flex flex-1 flex-col px-4 pt-5 pb-4 ${featured ? "md:px-8 md:py-8" : ""}`}>
                    {featured ? <p className="text-[13px] font-medium text-accent-deep">Empieza por aquí</p> : null}
                    <h3 className={`font-medium tracking-[-0.01em] ${featured ? "mt-1 font-display text-[36px] leading-tight font-normal" : "text-[21px]"}`}>{s.name}</h3>
                    <p className="mt-2 text-[15px] leading-relaxed text-ink-2">{s.description}</p>

                    <div className="num mt-5 flex flex-wrap items-center gap-2 text-[13px]">
                      <span className="pill">
                        <Clock className="size-3.5" strokeWidth={1.6} aria-hidden /> {s.durationMin} min
                      </span>
                      {s.monthlyFrom ? <span className="pill">o ${s.monthlyFrom}/mes</span> : null}
                    </div>
                    <p className="mt-3 text-[13px] text-mute">{s.financingNote}</p>

                    <div className="mt-auto flex items-end justify-between gap-3 pt-6">
                      <p className="num">
                        <span className="block text-[12px] text-mute">Desde</span>
                        <span className="text-[26px] leading-none font-medium tracking-[-0.02em]">{formatPrice(s.priceFrom)}</span>
                      </p>
                      <span className="inline-flex h-11 items-center gap-2 rounded-full bg-paper-2 px-4 text-[14px] font-medium transition-colors group-hover:bg-ink group-hover:text-paper">
                        Reservar <ArrowRight className="arrow size-4" aria-hidden />
                      </span>
                    </div>
                  </div>
                </Link>
              </Reveal>
            );
          })}

          <Reveal as="li" delay={160} className="lg:col-span-2">
            <div className="relative flex h-full flex-col justify-between gap-6 overflow-hidden rounded-[var(--radius-card)] bg-ink p-7 text-paper md:p-9">
              <div className="glow -right-16 -bottom-24 size-72 opacity-70" aria-hidden />
              <div className="relative">
                <p className="text-[14px] text-paper/70">¿No sabes qué necesitas?</p>
                <p className="mt-2 max-w-[22ch] font-display text-[34px] leading-tight md:text-[40px]">Cuéntanoslo y te orientamos antes de reservar.</p>
              </div>
              <div className="relative flex flex-wrap gap-3">
                <Link href="/reservar?servicio=primera-visita" className="btn btn-sun group">
                  Primera visita <ArrowRight className="arrow size-4" />
                </Link>
                <a href="#faq" className="btn border-paper/25 bg-transparent text-paper hover:border-paper">
                  <MessageCircle className="size-4" aria-hidden /> Preguntas frecuentes
                </a>
              </div>
            </div>
          </Reveal>
        </ul>
      </div>
    </section>
  );
}
