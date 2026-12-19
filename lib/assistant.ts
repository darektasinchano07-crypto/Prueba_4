/**
 * Respuestas locales del asistente (sin LLM). Se usan para los chips y como
 * respaldo cuando /api/assistant no está activo.
 */
import { clinic, faqs, formatPrice, locations, services, summarizeHours } from "@/data/clinic";

export type AssistantAction = { label: string; href: string };
export type AssistantReply = { text: string; actions?: AssistantAction[] };

export const quickChips = [
  { id: "precios", label: "Precios" },
  { id: "horarios", label: "Horarios" },
  { id: "sedes", label: "Sedes" },
  { id: "agendar", label: "Agendar cita" },
  { id: "financiacion", label: "Financiación" },
  { id: "urgencia", label: "Tengo dolor" },
] as const;

export type ChipId = (typeof quickChips)[number]["id"];

const tel = (p: string) => `tel:+1${p.replace(/\D/g, "")}`;

export function replyForChip(id: ChipId): AssistantReply {
  switch (id) {
    case "precios":
      return {
        text:
          "Precios orientativos (desde):\n" +
          services.map((s) => `· ${s.name}: ${formatPrice(s.priceFrom)}${s.monthlyFrom ? ` (o $${s.monthlyFrom}/mes)` : ""}`).join("\n") +
          "\nEl presupuesto final se cierra por escrito en la primera visita.",
        actions: [{ label: "Ver tabla de precios", href: "/#precios" }],
      };
    case "horarios":
      return {
        text: locations
          .map((l) => `${l.district}: ${summarizeHours(l.hours).filter((r) => r.time !== "Cerrado").map((r) => `${r.days} ${r.time}`).join(" · ")}`)
          .join("\n"),
        actions: [{ label: "Ver sedes", href: "/#sedes" }],
      };
    case "sedes":
      return {
        text: locations.map((l) => `${l.name}: ${l.address} · ${l.transit}`).join("\n"),
        actions: locations.map((l) => ({ label: `Reservar en ${l.district}`, href: `/reservar?sede=${l.id}` })),
      };
    case "agendar":
      return {
        text: "Puedes reservar online en 5 pasos: servicio, dentista, fecha y hora, tus datos y confirmación. Te damos un código de cita al terminar.",
        actions: [
          { label: "Reservar ahora", href: "/reservar" },
          { label: "Primera visita", href: "/reservar?servicio=primera-visita" },
        ],
      };
    case "financiacion":
      return {
        text: "Planes con CareCredit o Cherry: 6, 12 o 24 meses al 0 % (desde $300) y hasta 36 meses al 9.9 % APR en ortodoncia e implantes. También aceptamos HSA/FSA y la mayoría de seguros PPO. La aprobación tarda unos 5 minutos.",
        actions: [{ label: "Ver métodos de pago", href: "/#precios" }],
      };
    case "urgencia":
      return {
        text: `Si tienes dolor intenso, hinchazón o un golpe, llama ahora al ${clinic.emergencyPhone}: te damos cita el mismo día. Si hay fiebre alta, dificultad para tragar o respirar, acude a la sala de emergencias más cercana o llama al 911.`,
        actions: [
          { label: `Llamar ${clinic.emergencyPhone}`, href: tel(clinic.emergencyPhone) },
          { label: "Reservar urgencia", href: "/reservar?servicio=urgencias" },
        ],
      };
  }
}

const normalize = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

/** Clasificador de intención muy simple por palabras clave. */
export function replyForText(input: string): AssistantReply {
  const q = normalize(input);
  const has = (...words: string[]) => words.some((w) => q.includes(w));

  if (has("dolor", "duele", "urgen", "hinch", "golpe", "roto", "rota", "sangr")) return replyForChip("urgencia");
  const service = services.find((s) => has(normalize(s.name), normalize(s.id), ...(s.id === "ortodoncia" ? ["invisalign", "alineador", "brackets"] : [])));
  if (service && has("precio", "cuesta", "cuanto", "vale", "coste")) {
    return {
      text: `${service.name}: desde ${formatPrice(service.priceFrom)}${service.monthlyFrom ? `, o $${service.monthlyFrom}/mes financiado` : ""}. Duración aproximada ${service.durationMin} min. ${service.financingNote}.`,
      actions: [{ label: `Reservar ${service.name.toLowerCase()}`, href: `/reservar?servicio=${service.id}` }],
    };
  }
  if (has("precio", "cuesta", "cuanto", "tarifa", "coste")) return replyForChip("precios");
  if (has("financ", "plazo", "cuota", "mensual", "pagar", "pago", "tarjeta", "carecredit", "cherry", "hsa", "fsa")) return replyForChip("financiacion");
  if (has("horario", "hora", "abr", "cierr", "sabado")) return replyForChip("horarios");
  if (has("donde", "sede", "direccion", "metro", "llegar", "parking", "aparcar", "silver", "santa monica", "hollywood", "weho")) return replyForChip("sedes");
  if (has("cita", "reserv", "agend", "turno", "hueco")) return replyForChip("agendar");
  if (has("sin seguro", "no tengo seguro")) return { text: faqs[5].a };
  if (has("seguro", "insurance", "ppo", "delta", "cigna", "aetna", "metlife")) return { text: faqs[4].a };
  if (has("primera", "visita", "revision")) return { text: faqs[2].a, actions: [{ label: "Reservar primera visita", href: "/reservar?servicio=primera-visita" }] };
  if (service) {
    return { text: `${service.name}: ${service.description}`, actions: [{ label: "Reservar", href: `/reservar?servicio=${service.id}` }] };
  }
  return {
    text: `Puedo ayudarte con precios, horarios, sedes y reservas. Para cualquier otra duda, llama al ${clinic.mainPhone}.`,
    actions: [{ label: "Reservar cita", href: "/reservar" }],
  };
}

/** Contexto que se pasa al LLM cuando está activo. */
export function clinicContext() {
  return JSON.stringify({
    clinic,
    services: services.map(({ image: _i, ...s }) => s),
    locations: locations.map((l) => ({ ...l, hours: summarizeHours(l.hours) })),
    faqs,
  });
}
