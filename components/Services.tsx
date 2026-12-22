import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check, Clock, MessageCircle, Phone, Receipt } from "lucide-react";
import { getContent } from "@/data/content";
import { localHref, type Lang } from "@/lib/i18n";
import { SectionHead } from "./SectionHead";
import { Reveal } from "./Reveal";

const T = {
  es: {
    label: "Servicios",
    titleA: "Tratamientos explicados, ",
    titleB: "sin sorpresas",
    aside: "Aquí ves qué incluye cada uno y cuánto dura. Todos los precios están juntos en la tabla de Precios, y el importe final queda por escrito en la primera visita.",
    start: "Empieza por aquí",
    book: "Reservar",
    bookAria: "Reservar",
    unsure: "¿No sabes qué necesitas?",
    unsureTitle: "Cuéntanoslo y te orientamos antes de reservar.",
    points: ["Plan y presupuesto por escrito", "Tu copago, antes de empezar", "Financiación al 0 %"],
    first: "Reservar primera visita",
    firstSub: "45 min · te orientamos sin compromiso",
    allPrices: "Ver todos los precios",
    faq: "Leer las preguntas frecuentes",
    call: "Llamar a recepción",
    includes: "Incluye",
    included: ["Revisión completa con tu dentista", "Radiografía digital, sin coste extra", "Plan y presupuesto por escrito"],
  },
  en: {
    label: "Services",
    titleA: "Treatments explained, ",
    titleB: "no surprises",
    aside: "Here you can see what each one includes and how long it takes. All prices live together in the Pricing table, and the final amount is put in writing at your first visit.",
    start: "Start here",
    book: "Book",
    bookAria: "Book",
    unsure: "Not sure what you need?",
    unsureTitle: "Tell us and we'll guide you before you book.",
    points: ["Written plan and estimate", "Your copay, before we start", "0% financing"],
    first: "Book a first visit",
    firstSub: "45 min · no-pressure guidance",
    allPrices: "See all prices",
    faq: "Read the FAQ",
    call: "Call the front desk",
    includes: "Includes",
    included: ["Full exam with your dentist", "Digital X-rays at no extra cost", "A written plan and estimate"],
  },
};

export function Services({ lang }: { lang: Lang }) {
  const { clinic, services } = getContent(lang);
  const t = T[lang];
  return (
    <section id="servicios" aria-labelledby="servicios-title" className="py-20 md:py-28">
      <div className="frame">
        <SectionHead
          id="servicios-title"
          index="02"
          label={t.label}
          title={
            <>
              {t.titleA}
              <span className="sunmark">{t.titleB}</span>.
            </>
          }
          aside={t.aside}
        />

        <ul className="mt-12 grid gap-5 sm:grid-cols-2 md:mt-16 lg:grid-cols-3 lg:gap-6">
          {services.map((s, i) => {
            const featured = i === 0;
            return (
              <Reveal as="li" key={s.id} delay={(i % 3) * 80} className={featured ? "sm:col-span-2" : ""}>
                <Link
                  href={localHref(lang, `/reservar?servicio=${s.id}`)}
                  aria-label={`${t.bookAria} ${s.name}`}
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
                    {featured ? <p className="text-[13px] font-medium text-accent-deep">{t.start}</p> : null}
                    <h3 className={`font-medium tracking-[-0.01em] ${featured ? "mt-1 font-display text-[36px] leading-tight font-normal" : "text-[21px]"}`}>{s.name}</h3>
                    <p className="mt-2 text-[15px] leading-relaxed text-ink-2">{s.description}</p>
                    {featured ? (
                      <div className="mt-6 hidden rounded-2xl bg-paper-2/70 p-4 md:block">
                        <p className="text-[12px] font-medium text-mute">{t.includes}</p>
                        <ul className="mt-2 space-y-2 text-[14px]">
                          {t.included.map((x) => (
                            <li key={x} className="flex items-center gap-2.5">
                              <Check className="size-4 shrink-0 text-accent-deep" aria-hidden /> {x}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : null}

                    <div className="mt-auto flex items-center justify-between gap-3 pt-6">
                      <span className="num flex flex-wrap items-center gap-2 text-[13px]">
                        <span className="pill">
                          <Clock className="size-3.5" strokeWidth={1.6} aria-hidden /> {s.durationMin} min
                        </span>
                        <span className="text-mute">{s.short}</span>
                      </span>
                      <span className="inline-flex h-11 shrink-0 items-center gap-2 rounded-full bg-paper-2 px-4 text-[14px] font-medium transition-colors group-hover:bg-ink group-hover:text-paper">
                        {t.book} <ArrowRight className="arrow size-4" aria-hidden />
                      </span>
                    </div>
                  </div>
                </Link>
              </Reveal>
            );
          })}

          <Reveal as="li" delay={160} className="lg:col-span-2">
            <div className="relative grid h-full gap-8 overflow-hidden rounded-[var(--radius-card)] bg-ink p-7 text-paper md:grid-cols-2 md:items-center md:p-9">
              <div className="glow -right-16 -bottom-24 size-72 opacity-50" aria-hidden />
              <div className="relative">
                <p className="text-[14px] text-paper/70">{t.unsure}</p>
                <p className="mt-2 max-w-[18ch] font-display text-[34px] leading-tight md:text-[38px]">{t.unsureTitle}</p>
                <ul className="mt-6 space-y-2.5 text-[15px]">
                  {t.points.map((p) => (
                    <li key={p} className="flex items-center gap-3">
                      <span className="grid size-6 shrink-0 place-items-center rounded-full bg-paper/10 text-sun">
                        <Check className="size-3.5" aria-hidden />
                      </span>
                      {p}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="relative flex flex-col gap-2">
                <Link
                  href={localHref(lang, "/reservar?servicio=primera-visita")}
                  className="group flex items-center justify-between gap-3 rounded-2xl bg-accent px-5 py-4 text-accent-ink transition-colors hover:bg-accent-deep"
                >
                  <span>
                    <span className="block text-[16px] font-medium">{t.first}</span>
                    <span className="block text-[13px] opacity-80">{t.firstSub}</span>
                  </span>
                  <ArrowRight className="arrow size-4 shrink-0" aria-hidden />
                </Link>
                {[
                  { href: "#precios", icon: Receipt, label: t.allPrices },
                  { href: "#faq", icon: MessageCircle, label: t.faq },
                  { href: `tel:+1${clinic.mainPhone.replace(/\D/g, "")}`, icon: Phone, label: `${t.call} · ${clinic.mainPhone}` },
                ].map(({ href, icon: Icon, label }) => (
                  <a
                    key={href}
                    href={href}
                    className="num group flex items-center gap-3 rounded-2xl border border-paper/15 px-5 py-3.5 text-[15px] transition-colors hover:border-paper/40 hover:bg-paper/5"
                  >
                    <Icon className="size-4 shrink-0 text-sun" strokeWidth={1.6} aria-hidden />
                    <span className="flex-1">{label}</span>
                    <ArrowRight className="arrow size-4 shrink-0 opacity-60" aria-hidden />
                  </a>
                ))}
              </div>
            </div>
          </Reveal>
        </ul>
      </div>
    </section>
  );
}
