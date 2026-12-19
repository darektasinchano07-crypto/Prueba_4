import Link from "next/link";
import { clinic, locations, services, summarizeHours } from "@/data/clinic";
import { Newsletter } from "./Newsletter";
import { Wordmark } from "./Wordmark";

export function Footer() {
  return (
    <footer className="border-t border-line bg-paper">
      <div className="frame">
        <div className="grid grid-cols-1 gap-px bg-line md:grid-cols-2 lg:grid-cols-12">
          <div className="bg-paper px-5 py-8 md:px-6 lg:col-span-4">
            <p className="label text-ink">09 / Contacto</p>
            <p className="mt-4 font-display text-[32px] leading-[1.02]">{clinic.tagline}</p>
            <div className="mt-6">
              <Newsletter />
            </div>
          </div>
          <nav aria-label="Servicios" className="bg-paper px-5 py-8 md:px-6 lg:col-span-2">
            <p className="label text-mute">Servicios</p>
            <ul className="mt-4 space-y-2 text-[14px]">
              {services.map((s) => (
                <li key={s.id}>
                  <Link href={`/reservar?servicio=${s.id}`} className="hover:underline hover:underline-offset-4">
                    {s.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="bg-paper px-5 py-8 md:px-6 lg:col-span-4">
            <p className="label text-mute">Sedes</p>
            <ul className="mt-4 grid gap-5 text-[14px] sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
              {locations.map((l) => (
                <li key={l.id}>
                  <p className="font-medium">{l.district}</p>
                  <p className="text-ink-2">{l.address}</p>
                  <a href={`tel:${l.phone.replace(/\s/g, "")}`} className="num mt-1 block text-ink-2 hover:text-ink">
                    {l.phone}
                  </a>
                  <ul className="num mt-1 text-[12px] text-mute">
                    {summarizeHours(l.hours).filter((r) => r.time !== "Cerrado").map((r) => (
                      <li key={r.days}>
                        {r.days} {r.time}
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>
          </div>
          <div className="bg-paper px-5 py-8 md:px-6 lg:col-span-2">
            <p className="label text-mute">Clínica</p>
            <ul className="mt-4 space-y-2 text-[14px]">
              <li><Link href="/#equipo" className="hover:underline hover:underline-offset-4">Equipo</Link></li>
              <li><Link href="/#precios" className="hover:underline hover:underline-offset-4">Precios</Link></li>
              <li><Link href="/#faq" className="hover:underline hover:underline-offset-4">Preguntas</Link></li>
              <li><Link href="/reservar" className="hover:underline hover:underline-offset-4">Reservar / mis citas</Link></li>
              <li><a href={`mailto:${clinic.email}`} className="hover:underline hover:underline-offset-4">{clinic.email}</a></li>
            </ul>
            <p className="label mt-6 text-mute">Urgencias</p>
            <a href={`tel:${clinic.emergencyPhone.replace(/\s/g, "")}`} className="num mt-2 block text-[15px] font-medium">
              {clinic.emergencyPhone}
            </a>
          </div>
        </div>

        <div className="border-t border-line px-5 pt-6 pb-3 md:px-6">
          <Wordmark />
        </div>

        <div className="label flex flex-col gap-2 border-t border-line px-5 py-4 text-mute md:flex-row md:justify-between md:px-6">
          <span className="num">© {new Date().getFullYear()} {clinic.legalName}</span>
          <span>{clinic.registry}</span>
          <span className="flex gap-4">
            <a href="#" className="hover:text-ink">Aviso legal</a>
            <a href="#" className="hover:text-ink">Privacidad</a>
            <a href="#" className="hover:text-ink">Cookies</a>
          </span>
        </div>
      </div>
    </footer>
  );
}
