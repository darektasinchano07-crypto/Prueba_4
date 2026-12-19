import Link from "next/link";
import { Phone, Siren } from "lucide-react";
import { clinic, locations, services, summarizeHours } from "@/data/clinic";
import { Newsletter } from "./Newsletter";
import { Wordmark } from "./Wordmark";

const tel = (p: string) => `tel:+1${p.replace(/\D/g, "")}`;
const linkCls = "rounded-sm text-ink-2 transition-colors hover:text-ink";

export function Footer() {
  return (
    <footer className="relative mt-10 overflow-hidden rounded-t-[var(--radius-panel)] bg-paper-2 pt-16 md:mt-16 md:pt-20">
      <span className="glow -top-24 left-[8%] size-[420px]" aria-hidden />
      <div className="frame relative">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-8">
          {/* Boletín + contacto */}
          <div className="lg:col-span-5">
            <p className="eyebrow">
              <b>09</b> Contacto
            </p>
            <p className="mt-5 max-w-[16ch] font-display text-[34px] leading-[1.05] md:text-[42px]">
              Sonrisas sanas, <span className="sunmark">sin prisas</span>, en Los Ángeles.
            </p>
            <div className="card mt-8 max-w-md p-5">
              <Newsletter />
            </div>
          </div>

          <div className="grid gap-8 sm:grid-cols-2 lg:col-span-7 lg:grid-cols-3 lg:pt-4">
            <nav aria-label="Servicios">
              <p className="text-[13px] font-medium text-mute">Servicios</p>
              <ul className="mt-4 space-y-2.5 text-[15px]">
                {services.map((s) => (
                  <li key={s.id}>
                    <Link href={`/reservar?servicio=${s.id}`} className={linkCls}>
                      {s.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <nav aria-label="Clínica">
              <p className="text-[13px] font-medium text-mute">Clínica</p>
              <ul className="mt-4 space-y-2.5 text-[15px]">
                <li><Link href="/#equipo" className={linkCls}>Equipo e historia</Link></li>
                <li><Link href="/#resultados" className={linkCls}>Sonrisas</Link></li>
                <li><Link href="/#precios" className={linkCls}>Precios y seguros</Link></li>
                <li><Link href="/#faq" className={linkCls}>Preguntas</Link></li>
                <li><Link href="/reservar" className={linkCls}>Reservar / mis citas</Link></li>
                <li><a href={`mailto:${clinic.email}`} className={linkCls}>{clinic.email}</a></li>
              </ul>
            </nav>

            <div className="rounded-[var(--radius-card)] bg-ink p-5 text-paper sm:col-span-2 lg:col-span-1 lg:-mt-4">
              <p className="flex items-center gap-2 text-[13px] font-medium text-sun">
                <Siren className="size-4" aria-hidden /> Urgencias dentales
              </p>
              <a href={tel(clinic.emergencyPhone)} className="num mt-2 block text-[22px] font-medium">
                {clinic.emergencyPhone}
              </a>
              <p className="mt-2 text-[13px] leading-snug text-paper/70">
                Cita el mismo día. Si hay fiebre alta o te cuesta respirar, llama al {clinic.emergencyPublic}.
              </p>
              <p className="mt-4 text-[13px] text-paper/70">{clinic.languages}</p>
            </div>
          </div>
        </div>

        {/* Sedes */}
        <ul className="mt-14 grid gap-3 md:grid-cols-3">
          {locations.map((l) => (
            <li key={l.id} className="rounded-[var(--radius-card)] bg-card/70 p-5">
              <p className="font-medium">{l.district}</p>
              <p className="text-[14px] text-ink-2">
                {l.address}, {l.postalCode}
              </p>
              <ul className="num mt-2 text-[13px] text-mute">
                {summarizeHours(l.hours)
                  .filter((r) => r.time !== "Cerrado")
                  .map((r) => (
                    <li key={r.days}>
                      {r.days} · {r.time}
                    </li>
                  ))}
              </ul>
              <a href={tel(l.phone)} className="num mt-3 inline-flex items-center gap-1.5 text-[14px] text-ink-2 hover:text-ink">
                <Phone className="size-3.5" aria-hidden /> {l.phone}
              </a>
            </li>
          ))}
        </ul>

        <div className="mt-14 text-ink/90">
          <Wordmark />
        </div>

        <div className="flex flex-col gap-2 py-6 text-[13px] text-mute md:flex-row md:items-center md:justify-between">
          <span className="num">
            © {new Date().getFullYear()} {clinic.legalName} · Los Ángeles, CA
          </span>
          <span>{clinic.registry}</span>
          <span className="flex gap-4">
            {/* Enlaces de ejemplo: faltan los textos legales reales. */}
            <a href="#" className="hover:text-ink">Privacidad [PENDIENTE]</a>
            <a href="#" className="hover:text-ink">Cookies [PENDIENTE]</a>
            <a href="#" className="hover:text-ink">Aviso legal [PENDIENTE]</a>
          </span>
        </div>
      </div>
    </footer>
  );
}
