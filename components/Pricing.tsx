import Link from "next/link";
import { ArrowRight, CreditCard, HeartPulse, PiggyBank, ShieldCheck, Smartphone, Wallet } from "lucide-react";
import { formatPrice, getContent } from "@/data/content";
import { localHref, type Lang } from "@/lib/i18n";
import { SectionHead } from "./SectionHead";
import { Reveal } from "./Reveal";

const icons = {
  card: CreditCard,
  wallet: Smartphone,
  hsa: HeartPulse,
  insurance: ShieldCheck,
  financing: Wallet,
  cash: PiggyBank,
} as const;

const T = {
  es: {
    label: "Precios y pago",
    title: "Lo que cuesta, y cómo pagarlo.",
    aside: "Precios orientativos en dólares. Con seguro PPO te decimos tu copago antes de empezar; sin seguro, precio cerrado o plan Alvea+.",
    caption: "Precios orientativos por tratamiento",
    treatment: "Tratamiento",
    duration: "Duración",
    from: "Desde",
    financed: "Financiado",
    perMonth: "/mes",
    note: "Primera visita sin tratamiento: $95. Radiografías incluidas.",
    financingTitle: "Financiación con CareCredit o Cherry",
    months: "meses",
    example: "Ejemplo: implante de $3,200 a 24 meses = $133.33/mes, 0 % APR. Sujeto a aprobación de crédito.",
    cta: "Pedir presupuesto en la primera visita",
    methods: "Métodos aceptados",
  },
  en: {
    label: "Pricing & payment",
    title: "What it costs, and how to pay.",
    aside: "Estimated prices in US dollars. With PPO insurance we tell you your copay before we start; without insurance, a fixed price or the Alvea+ plan.",
    caption: "Estimated prices by treatment",
    treatment: "Treatment",
    duration: "Duration",
    from: "From",
    financed: "Financed",
    perMonth: "/mo",
    note: "First visit without treatment: $95. X-rays included.",
    financingTitle: "Financing with CareCredit or Cherry",
    months: "months",
    example: "Example: a $3,200 implant over 24 months = $133.33/mo, 0% APR. Subject to credit approval.",
    cta: "Get an estimate at your first visit",
    methods: "Accepted payment methods",
  },
};

export function Pricing({ lang }: { lang: Lang }) {
  const { financingPlans, paymentMethods, services } = getContent(lang);
  const t = T[lang];
  return (
    <section id="precios" aria-labelledby="precios-title" className="px-3 md:px-5">
      <div className="mx-auto max-w-[1400px] rounded-[var(--radius-panel)] bg-paper-2 py-20 md:py-28">
        <div className="frame">
          <SectionHead
            id="precios-title"
            index="05"
            label={t.label}
            title={t.title}
            aside={t.aside}
          />

          <div className="mt-12 grid gap-6 md:mt-16 lg:grid-cols-12 lg:gap-8">
            {/* Lista de precios */}
            <Reveal className="card overflow-hidden lg:col-span-7">
              <table className="num w-full text-left text-[15px]">
                <caption className="sr-only">{t.caption}</caption>
                <thead>
                  <tr className="text-[12px] text-mute">
                    <th scope="col" className="px-6 pt-6 pb-3 font-medium md:px-8">{t.treatment}</th>
                    <th scope="col" className="hidden px-3 pt-6 pb-3 text-right font-medium sm:table-cell">{t.duration}</th>
                    <th scope="col" className="px-3 pt-6 pb-3 text-right font-medium">{t.from}</th>
                    <th scope="col" className="px-6 pt-6 pb-3 text-right font-medium md:px-8">{t.financed}</th>
                  </tr>
                </thead>
                <tbody>
                  {services.map((s) => (
                    <tr key={s.id} className="group border-t border-line/70 transition-colors hover:bg-paper">
                      <th scope="row" className="px-6 py-4 font-normal md:px-8">
                        <Link href={localHref(lang, `/reservar?servicio=${s.id}`)} className="inline-flex items-center gap-2">
                          {s.name}
                          <ArrowRight className="size-3.5 -translate-x-1 opacity-0 transition-[opacity,translate] duration-200 group-hover:translate-x-0 group-hover:opacity-100" aria-hidden />
                        </Link>
                      </th>
                      <td className="hidden px-3 py-4 text-right text-ink-2 sm:table-cell">{s.durationMin} min</td>
                      <td className="px-3 py-4 text-right font-medium">{formatPrice(s.priceFrom, lang)}</td>
                      <td className="px-6 py-4 text-right text-ink-2 md:px-8">{s.monthlyFrom ? `$${s.monthlyFrom}${t.perMonth}` : "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="border-t border-line/70 px-6 py-4 text-[13px] text-mute md:px-8">{t.note}</p>
            </Reveal>

            {/* Financiación, escalonada */}
            <Reveal delay={120} className="flex flex-col gap-6 lg:col-span-5 lg:mt-12">
              <div className="relative overflow-hidden rounded-[var(--radius-card)] bg-ink p-6 text-paper md:p-8">
                <div className="glow -top-16 -right-16 size-60 opacity-60" aria-hidden />
                <p className="relative text-[14px] text-paper/70">{t.financingTitle}</p>
                <ul className="num relative mt-4 space-y-3">
                  {financingPlans.map((p) => (
                    <li key={p.months} className="flex items-baseline gap-4">
                      <span className="w-12 text-[30px] leading-none font-medium tracking-[-0.02em]">{p.months}</span>
                      <span className="flex-1 text-[14px] text-paper/75">{t.months} · {p.note}</span>
                      <span className="rounded-full bg-paper/10 px-2.5 py-1 text-[13px]">{p.apr}</span>
                    </li>
                  ))}
                </ul>
                <p className="relative mt-5 text-[13px] leading-relaxed text-paper/65">
                  {t.example}
                </p>
              </div>
              <Link href={localHref(lang, "/reservar")} className="btn btn-sun group h-14 w-full justify-between px-6">
                {t.cta} <ArrowRight className="arrow size-4" aria-hidden />
              </Link>
            </Reveal>
          </div>

          {/* Métodos de pago */}
          <Reveal className="mt-16 md:mt-20">
            <h3 className="text-[15px] font-medium text-ink-2">{t.methods}</h3>
            <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {paymentMethods.map((m) => {
                const Icon = icons[m.id];
                return (
                  <li key={m.id} className="flex gap-4 rounded-2xl bg-card px-5 py-4">
                    <span className="grid size-10 shrink-0 place-items-center rounded-full bg-paper-2 text-accent-deep">
                      <Icon className="size-[18px]" strokeWidth={1.6} aria-hidden />
                    </span>
                    <span>
                      <span className="block text-[15px] font-medium">{m.name}</span>
                      <span className="mt-0.5 block text-[13px] leading-relaxed text-ink-2">{m.detail}</span>
                    </span>
                  </li>
                );
              })}
            </ul>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
