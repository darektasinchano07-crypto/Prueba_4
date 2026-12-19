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
    <section aria-labelledby="reservar-title" className="frame">
      <div className="grid grid-cols-1 md:grid-cols-12">
        <div className="flex items-start gap-3 border-b border-line px-5 py-4 md:col-span-3 md:border-r md:px-6 md:py-6">
          <span className="label num">08</span>
          <span className="label text-mute">/</span>
          <span className="label">Reserva</span>
        </div>
        <div className="border-b border-line px-5 py-6 md:col-span-9 md:px-8 md:py-8">
          <h1 id="reservar-title" className="font-display text-[44px] leading-none md:text-[64px]">
            Pide tu cita.
          </h1>
          <p className="mt-3 text-[15px] text-ink-2">Dos minutos, sin registro. ¿Prefieres hablar? Llama al <a className="num underline underline-offset-4" href={`tel:${clinic.mainPhone.replace(/\s/g, "")}`}>{clinic.mainPhone}</a>.</p>
        </div>
      </div>
      <BookingWizard initialService={servicio} initialDentist={dentista} initialLocation={sede} />
    </section>
  );
}
