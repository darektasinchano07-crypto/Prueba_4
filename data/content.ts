/**
 * Contenido por idioma. Los componentes llaman a `getContent(lang)` y reciben
 * los mismos datos de data/clinic.ts con los textos ya traducidos.
 */
import * as es from "./clinic";
import { en } from "./clinic.en";
import type { Lang } from "@/lib/i18n";
import type { Dentist, Location, OpeningHours, Service, Weekday } from "./clinic";

function build(lang: Lang) {
  if (lang === "es") {
    return {
      clinic: es.clinic,
      kpis: es.kpis,
      story: es.story,
      services: es.services,
      dentists: es.dentists,
      locations: es.locations,
      paymentMethods: es.paymentMethods,
      financingPlans: es.financingPlans,
      faqs: es.faqs,
      results: es.results,
      smiles: es.smiles,
      testimonials: es.testimonials,
      navLinks: es.navLinks,
      weekdayNames: es.weekdayNames as readonly string[],
      weekdayShort: es.weekdayShort as readonly string[],
    };
  }
  return {
    clinic: { ...es.clinic, ...en.clinic },
    kpis: en.kpis,
    story: {
      ...es.story,
      title: en.story.title,
      body: en.story.body,
      signature: en.story.signature,
      milestones: es.story.milestones.map((m, i) => ({ ...m, text: en.story.milestones[i] })),
    },
    services: es.services.map((s): Service => ({ ...s, ...en.services[s.id as keyof typeof en.services] })),
    dentists: es.dentists.map((d): Dentist => ({ ...d, ...en.dentists[d.id as keyof typeof en.dentists] })),
    locations: es.locations.map((l): Location => ({ ...l, ...en.locations[l.id as keyof typeof en.locations] })),
    paymentMethods: es.paymentMethods.map((p) => ({ ...p, ...en.paymentMethods[p.id] })),
    financingPlans: es.financingPlans.map((p, i) => ({ ...p, note: en.financingPlans[i] })),
    faqs: en.faqs,
    results: es.results.map((r) => ({ ...r, ...en.results[r.id] })),
    smiles: es.smiles.map((s, i) => ({ ...s, ...en.smiles[i] })),
    testimonials: es.testimonials.map((t, i) => ({ ...t, ...en.testimonials[i] })),
    navLinks: es.navLinks.map((n, i) => ({ ...n, label: en.navLinks[i] })),
    weekdayNames: en.weekdayNames as readonly string[],
    weekdayShort: en.weekdayShort as readonly string[],
  };
}

const cache: Partial<Record<Lang, ReturnType<typeof build>>> = {};
export function getContent(lang: Lang) {
  return (cache[lang] ??= build(lang));
}
export type Content = ReturnType<typeof getContent>;

export function formatPrice(value: number, lang: Lang) {
  if (value === 0) return lang === "en" ? "Free" : "Gratis";
  return es.formatPrice(value);
}

export const closedLabel = (lang: Lang) => (lang === "en" ? "Closed" : "Cerrado");

/** Igual que `summarizeHours` de data/clinic.ts, con los días en el idioma pedido. */
export function summarizeHours(hours: OpeningHours, lang: Lang) {
  const short = getContent(lang).weekdayShort;
  const order: Weekday[] = [1, 2, 3, 4, 5, 6, 0];
  const rows: { days: string; time: string; closed: boolean }[] = [];
  let start: Weekday | null = null;
  let prev: Weekday | null = null;
  let current = "";
  const flush = () => {
    if (start === null || prev === null) return;
    const days = start === prev ? short[start] : `${short[start]}–${short[prev]}`;
    rows.push({ days, time: current, closed: current === closedLabel(lang) });
  };
  for (const d of order) {
    const h = hours[d];
    const time = h ? `${es.formatTime(h[0])}–${es.formatTime(h[1])}` : closedLabel(lang);
    if (time !== current) {
      flush();
      start = d;
      current = time;
    }
    prev = d;
  }
  flush();
  return rows;
}

export function findService(lang: Lang, id: string | null | undefined) {
  return getContent(lang).services.find((s) => s.id === id);
}
export function findDentist(lang: Lang, id: string | null | undefined) {
  return getContent(lang).dentists.find((d) => d.id === id);
}
export function findLocation(lang: Lang, id: string | null | undefined) {
  return getContent(lang).locations.find((l) => l.id === id);
}

export { formatTime } from "./clinic";
