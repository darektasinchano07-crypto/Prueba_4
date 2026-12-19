import Link from "next/link";
import { ArrowRight, Banknote, CreditCard, HeartPulse, Landmark, Smartphone, Wallet } from "lucide-react";
import { financingPlans, formatPrice, paymentMethods, services } from "@/data/clinic";
import { SectionHead } from "./SectionHead";

const icons = {
  card: CreditCard,
  bizum: Smartphone,
  cash: Banknote,
  transfer: Landmark,
  financing: Wallet,
  insurance: HeartPulse,
} as const;

export function Pricing() {
  return (
    <section id="precios" aria-labelledby="precios-title" className="frame border-t border-line">
      <SectionHead
        id="precios-title"
        index="05"
        label="Precios y pago"
        title="Lo que cuesta, cómo pagarlo."
        aside={<>Precios orientativos. Servicios sanitarios exentos de IVA. Presupuesto final cerrado y por escrito.</>}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Tabla de precios */}
        <div className="border-b border-line lg:col-span-7 lg:border-r lg:border-b-0">
          <table className="num w-full text-left text-[15px]">
            <caption className="sr-only">Precios orientativos por tratamiento</caption>
            <thead>
              <tr className="label border-b border-line text-mute">
                <th scope="col" className="px-5 py-3 font-normal md:px-6">Tratamiento</th>
                <th scope="col" className="hidden px-3 py-3 text-right font-normal sm:table-cell">Duración</th>
                <th scope="col" className="px-3 py-3 text-right font-normal">Desde</th>
                <th scope="col" className="px-5 py-3 text-right font-normal md:px-6">Financiado</th>
              </tr>
            </thead>
            <tbody>
              {services.map((s) => (
                <tr key={s.id} className="border-b border-line last:border-b-0">
                  <th scope="row" className="px-5 py-4 font-normal md:px-6">
                    <Link href={`/reservar?servicio=${s.id}`} className="underline-offset-4 hover:underline">
                      {s.name}
                    </Link>
                  </th>
                  <td className="hidden px-3 py-4 text-right text-ink-2 sm:table-cell">{s.durationMin} min</td>
                  <td className="px-3 py-4 text-right font-medium">{formatPrice(s.priceFrom)}</td>
                  <td className="px-5 py-4 text-right text-ink-2 md:px-6">{s.monthlyFrom ? `${s.monthlyFrom} €/mes` : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Financiación */}
        <div className="flex flex-col lg:col-span-5">
          <div className="border-b border-line px-5 py-4 md:px-6">
            <p className="label text-ink">Financiación</p>
          </div>
          <ul className="num">
            {financingPlans.map((p) => (
              <li key={p.months} className="grid grid-cols-[72px_1fr_auto] items-baseline gap-3 border-b border-line px-5 py-4 md:px-6">
                <span className="text-[28px] leading-none font-medium tracking-[-0.02em]">{p.months}</span>
                <span className="text-[14px] text-ink-2">meses · {p.note}</span>
                <span className="text-[14px] font-medium">{p.apr}</span>
              </li>
            ))}
          </ul>
          <p className="px-5 py-4 text-[13px] leading-relaxed text-mute md:px-6">
            Ejemplo: implante de 950 € a 24 meses = 39,58 €/mes, TIN 0 %, TAE 0 %. Sujeto a aprobación de la entidad financiera.
          </p>
          <Link href="/reservar" className="mt-auto flex items-center justify-between border-t border-line px-5 py-4 text-[14px] font-medium transition-colors hover:bg-ink hover:text-paper md:px-6">
            Pedir presupuesto en la primera visita <ArrowRight className="size-4" aria-hidden />
          </Link>
        </div>
      </div>

      {/* Métodos de pago */}
      <div className="border-t border-line px-5 py-4 md:px-6">
        <p className="label text-ink">Métodos aceptados</p>
      </div>
      <ul className="grid grid-cols-1 gap-px border-t border-line bg-line sm:grid-cols-2 lg:grid-cols-6">
        {paymentMethods.map((m) => {
          const Icon = icons[m.id];
          return (
            <li key={m.id} className="flex gap-4 bg-paper px-5 py-5 lg:flex-col lg:gap-3 lg:px-6">
              <Icon className="size-5 shrink-0" strokeWidth={1.5} aria-hidden />
              <div>
                <p className="text-[15px] font-medium">{m.name}</p>
                <p className="mt-1 text-[13px] leading-relaxed text-ink-2">{m.detail}</p>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
