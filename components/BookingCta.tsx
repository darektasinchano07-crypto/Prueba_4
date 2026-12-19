import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { STEPS } from "@/lib/booking";
import { SectionHead } from "./SectionHead";

export function BookingCta() {
  return (
    <section id="cita" aria-labelledby="cita-title" className="frame border-t border-line">
      <SectionHead
        id="cita-title"
        index="08"
        label="Cita online"
        title="Reserva en cinco pasos."
        aside={<>Sin registro. Recibes un código de cita y puedes añadirla a tu calendario o confirmarla por WhatsApp.</>}
      />
      <ol className="grid grid-cols-2 gap-px bg-line sm:grid-cols-3 lg:grid-cols-5">
        {STEPS.map((s, i) => (
          <li key={s} className="bg-paper px-5 py-6 md:px-6">
            <span className="label num text-mute">Paso {String(i + 1).padStart(2, "0")}</span>
            <p className="mt-3 text-[18px] font-medium">{s}</p>
          </li>
        ))}
        <li className="bg-ink sm:col-span-1 lg:hidden">
          <Link href="/reservar" className="flex h-full items-center justify-between px-5 py-6 text-[15px] font-medium text-paper">
            Empezar <ArrowRight className="size-4" />
          </Link>
        </li>
      </ol>
      <Link href="/reservar" className="hidden items-center justify-between border-t border-line bg-ink px-6 py-6 text-[18px] font-medium text-paper transition-colors hover:bg-accent lg:flex">
        Empezar la reserva
        <ArrowRight className="size-5" aria-hidden />
      </Link>
    </section>
  );
}
