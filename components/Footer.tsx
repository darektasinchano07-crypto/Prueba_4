import Link from "next/link";
import { Phone, Siren } from "lucide-react";
import { getContent, summarizeHours } from "@/data/content";
import { localHref, type Lang } from "@/lib/i18n";
import { Newsletter } from "./Newsletter";
import { Wordmark } from "./Wordmark";

const tel = (p: string) => `tel:+1${p.replace(/\D/g, "")}`;
const linkCls = "rounded-sm text-ink-2 transition-colors hover:text-ink";

const T = {
  es: {
    contact: "Contacto",
    claimA: "Sonrisas sanas, ",
    claimB: "sin prisas",
    claimC: ", en Los Ángeles.",
    services: "Servicios",
    clinic: "Clínica",
    links: ["Equipo e historia", "Sonrisas", "Precios y seguros", "Preguntas", "Reservar / mis citas"],
    urgent: "Urgencias dentales",
    urgentText: (n: string) => `Cita el mismo día. Si hay fiebre alta o te cuesta respirar, llama al ${n}.`,
    legal: ["Privacidad [PENDIENTE]", "Cookies [PENDIENTE]", "Aviso legal [PENDIENTE]"],
  },
  en: {
    contact: "Contact",
    claimA: "Healthy smiles, ",
    claimB: "unhurried",
    claimC: ", in Los Angeles.",
    services: "Services",
    clinic: "Clinic",
    links: ["Team & story", "Smiles", "Pricing & insurance", "FAQ", "Book / my appointments"],
    urgent: "Dental emergencies",
    urgentText: (n: string) => `Same-day appointments. If you have a high fever or trouble breathing, call ${n}.`,
    legal: ["Privacy [PENDING]", "Cookies [PENDING]", "Legal notice [PENDING]"],
  },
};
const clinicHrefs = ["/#equipo", "/#resultados", "/#precios", "/#faq", "/reservar"];

export function Footer({ lang }: { lang: Lang }) {
  const { clinic, locations, services } = getContent(lang);
  const t = T[lang];
  return (
    <footer className="relative mt-10 overflow-hidden rounded-t-[var(--radius-panel)] bg-paper-2 pt-16 md:mt-16 md:pt-20">
      <span className="glow -top-24 left-[8%] size-[420px]" aria-hidden />
      <div className="frame relative">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-8">
          {/* Boletín + contacto */}
          <div className="lg:col-span-5">
            <p className="eyebrow">
              <b>09</b> {t.contact}
            </p>
            <p className="mt-5 max-w-[16ch] font-display text-[34px] leading-[1.05] md:text-[42px]">
              {t.claimA}
              <span className="sunmark">{t.claimB}</span>
              {t.claimC}
            </p>
            <div className="card mt-8 max-w-md p-5">
              <Newsletter lang={lang} />
            </div>
          </div>

          <div className="grid gap-8 sm:grid-cols-2 lg:col-span-7 lg:grid-cols-3 lg:pt-4">
            <nav aria-label={t.services}>
              <p className="text-[13px] font-medium text-mute">{t.services}</p>
              <ul className="mt-4 space-y-2.5 text-[15px]">
                {services.map((s) => (
                  <li key={s.id}>
                    <Link href={localHref(lang, `/reservar?servicio=${s.id}`)} className={linkCls}>
                      {s.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <nav aria-label={t.clinic}>
              <p className="text-[13px] font-medium text-mute">{t.clinic}</p>
              <ul className="mt-4 space-y-2.5 text-[15px]">
                {clinicHrefs.map((h, i) => (
                  <li key={h}>
                    <Link href={localHref(lang, h)} className={linkCls}>
                      {t.links[i]}
                    </Link>
                  </li>
                ))}
                <li><a href={`mailto:${clinic.email}`} className={linkCls}>{clinic.email}</a></li>
              </ul>
            </nav>

            <div className="rounded-[var(--radius-card)] bg-ink p-5 text-paper sm:col-span-2 lg:col-span-1 lg:-mt-4">
              <p className="flex items-center gap-2 text-[13px] font-medium text-sun">
                <Siren className="size-4" aria-hidden /> {t.urgent}
              </p>
              <a href={tel(clinic.emergencyPhone)} className="num mt-2 block text-[22px] font-medium">
                {clinic.emergencyPhone}
              </a>
              <p className="mt-2 text-[13px] leading-snug text-paper/70">
                {t.urgentText(clinic.emergencyPublic)}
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
                {summarizeHours(l.hours, lang)
                  .filter((r) => !r.closed)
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
            {t.legal.map((l) => (
              <a key={l} href="#" className="hover:text-ink">
                {l}
              </a>
            ))}
          </span>
        </div>
      </div>
    </footer>
  );
}
