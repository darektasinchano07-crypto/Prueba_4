import type { Metadata } from "next";
import { BookingWizard } from "@/components/booking/BookingWizard";
import { clinic } from "@/data/clinic";

export const metadata: Metadata = {
  title: `Reservar cita — ${clinic.name}`,
  description: "Reserva tu cita en cinco pasos: servicio, dentista, fecha y hora, datos y confirmación.",
};

type Search = { servicio?: string; dentista?: string; sede?: string };

export default async function ReservarPage({ searchParams }: { searchParams: Promise<Search> }) {
  const { servicio, dentista, sede } = await searchParams;
  return (
    <section aria-labelledby="reservar-title" className="frame relative pt-6 pb-20 md:pt-10">
      <span className="glow -top-20 right-[10%] size-[360px]" aria-hidden />
      <div className="relative grid gap-4 md:grid-cols-12 md:items-end">
        <div className="md:col-span-8">
          <p className="eyebrow">
            <b>08</b> Reserva
          </p>
          <h1 id="reservar-title" className="mt-5 font-display text-[44px] leading-[1.02] md:text-[64px]">
            Pide tu cita, <span className="sunmark">sin prisas</span>.
          </h1>
        </div>
        <p className="text-[15px] text-ink-2 md:col-span-4 md:pb-2">
          Dos minutos, sin registro. ¿Prefieres hablar? Llama al{" "}
          <a className="num underline underline-offset-4" href={`tel:+1${clinic.mainPhone.replace(/\D/g, "")}`}>
            {clinic.mainPhone}
          </a>
          .
        </p>
      </div>
      <BookingWizard initialService={servicio} initialDentist={dentista} initialLocation={sede} />
    </section>
  );
}
