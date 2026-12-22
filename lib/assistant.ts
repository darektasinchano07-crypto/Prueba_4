/**
 * Respuestas locales del asistente (sin LLM), en español e inglés. Se usan
 * para los chips y como respaldo cuando /api/assistant no está activo.
 */
import { formatPrice, getContent, summarizeHours } from "@/data/content";
import { localHref, type Lang } from "./i18n";

export type AssistantAction = { label: string; href: string };
export type AssistantReply = { text: string; actions?: AssistantAction[] };

const CHIPS = {
  es: { precios: "Precios", horarios: "Horarios", sedes: "Sedes", agendar: "Agendar cita", financiacion: "Financiación", urgencia: "Tengo dolor" },
  en: { precios: "Prices", horarios: "Hours", sedes: "Locations", agendar: "Book a visit", financiacion: "Financing", urgencia: "I'm in pain" },
} as const;

export type ChipId = keyof (typeof CHIPS)["es"];
export const chipsFor = (lang: Lang) => (Object.keys(CHIPS[lang]) as ChipId[]).map((id) => ({ id, label: CHIPS[lang][id] }));

const T = {
  es: {
    greeting: "¡Hola! Soy la recepción online de Alvea. Te ayudo con precios, horarios, sedes, seguros y citas. Elige una opción o escríbeme.",
    pricesHead: "Precios orientativos (desde):",
    perMonth: (n: number) => ` (o $${n}/mes)`,
    pricesFoot: "El presupuesto final se cierra por escrito en la primera visita.",
    seeTable: "Ver tabla de precios",
    seeLocations: "Ver sedes",
    bookAt: (d: string) => `Reservar en ${d}`,
    agendar: "Puedes reservar online en 5 pasos: servicio, dentista, fecha y hora, tus datos y confirmación. Te damos un código de cita al terminar.",
    bookNow: "Reservar ahora",
    firstVisit: "Primera visita",
    financing:
      "Planes con CareCredit o Cherry: 6, 12 o 24 meses al 0 % (desde $300) y hasta 36 meses al 9.9 % APR en ortodoncia e implantes. También aceptamos HSA/FSA y la mayoría de seguros PPO. La aprobación tarda unos 5 minutos.",
    seeMethods: "Ver métodos de pago",
    urgent: (p: string) =>
      `Si tienes dolor intenso, hinchazón o un golpe, llama ahora al ${p}: te damos cita el mismo día. Si hay fiebre alta, dificultad para tragar o respirar, acude a la sala de emergencias más cercana o llama al 911.`,
    call: (p: string) => `Llamar ${p}`,
    bookUrgent: "Reservar urgencia",
    servicePrice: (name: string, price: string, monthly: number | null | undefined, min: number, note: string) =>
      `${name}: desde ${price}${monthly ? `, o $${monthly}/mes financiado` : ""}. Duración aproximada ${min} min. ${note}.`,
    bookService: (n: string) => `Reservar ${n.toLowerCase()}`,
    bookFirst: "Reservar primera visita",
    book: "Reservar",
    fallback: (p: string) => `Puedo ayudarte con precios, horarios, sedes y reservas. Para cualquier otra duda, llama al ${p}.`,
    bookAppt: "Reservar cita",
  },
  en: {
    greeting: "Hi! I'm Alvea's online front desk. I can help with prices, hours, locations, insurance and appointments. Pick an option or type your question.",
    pricesHead: "Estimated prices (from):",
    perMonth: (n: number) => ` (or $${n}/mo)`,
    pricesFoot: "The final estimate is put in writing at your first visit.",
    seeTable: "See the price table",
    seeLocations: "See locations",
    bookAt: (d: string) => `Book in ${d}`,
    agendar: "You can book online in 5 steps: service, dentist, date and time, your details and confirmation. You get a booking code at the end.",
    bookNow: "Book now",
    firstVisit: "First visit",
    financing:
      "Plans with CareCredit or Cherry: 6, 12 or 24 months at 0% (from $300) and up to 36 months at 9.9% APR for orthodontics and implants. We also accept HSA/FSA and most PPO insurance. Approval takes about 5 minutes.",
    seeMethods: "See payment methods",
    urgent: (p: string) =>
      `If you have severe pain, swelling or an injury, call ${p} now: we'll see you the same day. If you have a high fever or trouble swallowing or breathing, go to the nearest emergency room or call 911.`,
    call: (p: string) => `Call ${p}`,
    bookUrgent: "Book an emergency visit",
    servicePrice: (name: string, price: string, monthly: number | null | undefined, min: number, note: string) =>
      `${name}: from ${price}${monthly ? `, or $${monthly}/mo financed` : ""}. Takes about ${min} min. ${note}.`,
    bookService: (n: string) => `Book ${n.toLowerCase()}`,
    bookFirst: "Book a first visit",
    book: "Book",
    fallback: (p: string) => `I can help with prices, hours, locations and bookings. For anything else, call ${p}.`,
    bookAppt: "Book an appointment",
  },
};

export const greetingFor = (lang: Lang) => T[lang].greeting;

const tel = (p: string) => `tel:+1${p.replace(/\D/g, "")}`;

export function replyForChip(id: ChipId, lang: Lang = "es"): AssistantReply {
  const { clinic, locations, services } = getContent(lang);
  const t = T[lang];
  const href = (p: string) => localHref(lang, p);
  switch (id) {
    case "precios":
      return {
        text:
          `${t.pricesHead}\n` +
          services.map((s) => `· ${s.name}: ${formatPrice(s.priceFrom, lang)}${s.monthlyFrom ? t.perMonth(s.monthlyFrom) : ""}`).join("\n") +
          `\n${t.pricesFoot}`,
        actions: [{ label: t.seeTable, href: href("/#precios") }],
      };
    case "horarios":
      return {
        text: locations
          .map((l) => `${l.district}: ${summarizeHours(l.hours, lang).filter((r) => !r.closed).map((r) => `${r.days} ${r.time}`).join(" · ")}`)
          .join("\n"),
        actions: [{ label: t.seeLocations, href: href("/#sedes") }],
      };
    case "sedes":
      return {
        text: locations.map((l) => `${l.name}: ${l.address} · ${l.transit}`).join("\n"),
        actions: locations.map((l) => ({ label: t.bookAt(l.district), href: href(`/reservar?sede=${l.id}`) })),
      };
    case "agendar":
      return {
        text: t.agendar,
        actions: [
          { label: t.bookNow, href: href("/reservar") },
          { label: t.firstVisit, href: href("/reservar?servicio=primera-visita") },
        ],
      };
    case "financiacion":
      return { text: t.financing, actions: [{ label: t.seeMethods, href: href("/#precios") }] };
    case "urgencia":
      return {
        text: t.urgent(clinic.emergencyPhone),
        actions: [
          { label: t.call(clinic.emergencyPhone), href: tel(clinic.emergencyPhone) },
          { label: t.bookUrgent, href: href("/reservar?servicio=urgencias") },
        ],
      };
  }
}

const normalize = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

/** Clasificador de intención muy simple por palabras clave (ES + EN). */
export function replyForText(input: string, lang: Lang = "es"): AssistantReply {
  const { clinic, faqs, services } = getContent(lang);
  const esServices = getContent("es").services;
  const t = T[lang];
  const href = (p: string) => localHref(lang, p);
  const q = normalize(input);
  const has = (...words: string[]) => words.some((w) => q.includes(w));
  const chip = (id: ChipId) => replyForChip(id, lang);

  if (has("dolor", "duele", "urgen", "hinch", "golpe", "roto", "rota", "sangr", "pain", "hurt", "emergenc", "swell", "broke", "bleed", "chipped")) return chip("urgencia");
  const service = services.find((s, i) =>
    has(
      normalize(s.name),
      normalize(esServices[i].name),
      normalize(s.id),
      ...(s.id === "ortodoncia" ? ["invisalign", "alineador", "brackets", "aligner", "braces", "orthodont"] : []),
      ...(s.id === "implantes" ? ["implant"] : []),
      ...(s.id === "blanqueamiento" ? ["whiten", "bleach"] : []),
    ),
  );
  const askingPrice = has("precio", "cuesta", "cuanto", "vale", "coste", "tarifa", "price", "cost", "how much", "fee");
  if (service && askingPrice) {
    return {
      text: t.servicePrice(service.name, formatPrice(service.priceFrom, lang), service.monthlyFrom, service.durationMin, service.financingNote),
      actions: [{ label: t.bookService(service.name), href: href(`/reservar?servicio=${service.id}`) }],
    };
  }
  if (askingPrice) return chip("precios");
  if (has("financ", "plazo", "cuota", "mensual", "pagar", "pago", "tarjeta", "carecredit", "cherry", "hsa", "fsa", "monthly", "pay", "installment")) return chip("financiacion");
  if (has("horario", "hora", "abr", "cierr", "sabado", "hours", "open", "close", "saturday")) return chip("horarios");
  if (has("donde", "sede", "direccion", "metro", "llegar", "parking", "aparcar", "where", "address", "location", "office", "silver", "santa monica", "hollywood", "weho")) return chip("sedes");
  if (has("cita", "reserv", "agend", "turno", "hueco", "book", "appointment", "schedule", "slot")) return chip("agendar");
  if (has("sin seguro", "no tengo seguro", "no insurance", "without insurance", "uninsured", "don't have insurance")) return { text: faqs[5].a };
  if (has("seguro", "insurance", "ppo", "delta", "cigna", "aetna", "metlife")) return { text: faqs[4].a };
  if (has("primera", "visita", "revision", "first", "checkup", "check-up", "cleaning")) {
    return { text: faqs[2].a, actions: [{ label: t.bookFirst, href: href("/reservar?servicio=primera-visita") }] };
  }
  if (service) return { text: `${service.name}: ${service.description}`, actions: [{ label: t.book, href: href(`/reservar?servicio=${service.id}`) }] };
  return { text: t.fallback(clinic.mainPhone), actions: [{ label: t.bookAppt, href: href("/reservar") }] };
}

/** Contexto que se pasa al LLM cuando está activo. */
export function clinicContext(lang: Lang = "es") {
  const { clinic, faqs, locations, services } = getContent(lang);
  return JSON.stringify({
    clinic,
    services: services.map(({ image: _i, ...s }) => s),
    locations: locations.map((l) => ({ ...l, hours: summarizeHours(l.hours, lang) })),
    faqs,
  });
}
