/**
 * Lógica de reserva desacoplada de la UI.
 *
 * Los huecos son simulados. La confirmación pasa por POST /api/bookings, que
 * valida todo en el servidor (ver `validateBookingRequest`); la copia local en
 * localStorage solo alimenta «Mis citas». Para conectar una agenda real,
 * reimplementa `getAvailability` y la ruta /api/bookings contra tu API (Doctoralia, Gesden, Clinic Cloud, Google Calendar…). La UI solo
 * depende de las firmas de este archivo.
 */
import {
  clinic,
  dentists,
  getDentist,
  getLocation,
  getService,
  formatTime,
  type Dentist,
  type Location,
  type Weekday,
} from "@/data/clinic";
import { EMAIL_RE, LIMITS } from "./validation";
import { findDentist, findLocation, findService } from "@/data/content";
import type { Lang } from "./i18n";

/** Mensajes de la reserva en cada idioma (cliente y servidor). */
const M = {
  es: {
    name: "Escribe tu nombre y apellido.",
    nameBad: "Revisa el nombre (sin enlaces ni símbolos raros).",
    phone: "Teléfono de 10 cifras, p. ej. (323) 555-0148.",
    email: "Revisa el formato del email.",
    notes: (n: number) => `Máximo ${n} caracteres.`,
    consent: "Necesario para reservar.",
    missing: "Faltan datos de la cita o no son válidos.",
    window: "La fecha está fuera del periodo de reserva.",
    taken: "Ese hueco ya no está disponible. Elige otra hora.",
    network: "Sin conexión. Inténtalo de nuevo o llámanos.",
    rate: "Demasiados intentos. Espera unos minutos o llámanos.",
    server: "No se pudo confirmar la cita. Llámanos y te ayudamos.",
    spam: "No hemos podido verificar el envío. Llámanos y te ayudamos.",
    bad: "Petición no válida.",
    appt: "Cita",
    code: "Código",
    arrive: "Llega 10 minutos antes y trae tu tarjeta del seguro. Para cambios:",
    reminder: "Recordatorio de cita",
    wa: (code: string, svc: string, date: string, time: string, loc: string) =>
      `Hola, tengo la cita ${code} (${svc}) el ${date} a las ${time} en ${loc}. Quería confirmarla.`,
  },
  en: {
    name: "Enter your first and last name.",
    nameBad: "Check the name (no links or unusual symbols).",
    phone: "10-digit phone, e.g. (323) 555-0148.",
    email: "Check the email format.",
    notes: (n: number) => `${n} characters max.`,
    consent: "Required to book.",
    missing: "Some appointment details are missing or invalid.",
    window: "That date is outside the booking window.",
    taken: "That slot is no longer available. Please pick another time.",
    network: "No connection. Try again or give us a call.",
    rate: "Too many attempts. Wait a few minutes or give us a call.",
    server: "We couldn't confirm the appointment. Call us and we'll help.",
    spam: "We couldn't verify the submission. Call us and we'll help.",
    bad: "Invalid request.",
    appt: "Appointment",
    code: "Code",
    arrive: "Please arrive 10 minutes early and bring your insurance card. To make changes:",
    reminder: "Appointment reminder",
    wa: (code: string, svc: string, date: string, time: string, loc: string) =>
      `Hi, I have appointment ${code} (${svc}) on ${date} at ${time} at ${loc}. I'd like to confirm it.`,
  },
};
export const bookingMessages = (lang: Lang) => M[lang];

export type BookingDraft = {
  serviceId: string | null;
  dentistId: string | null; // "any" = primer dentista disponible
  locationId: string | null;
  date: string | null; // YYYY-MM-DD
  time: string | null; // HH:MM
  patient: { name: string; phone: string; email: string; notes: string; firstVisit: boolean };
};

export type Booking = {
  code: string;
  serviceId: string;
  dentistId: string;
  locationId: string;
  date: string;
  time: string;
  patient: BookingDraft["patient"];
  createdAt: string;
  status: "confirmada" | "cancelada";
};

export const emptyDraft: BookingDraft = {
  serviceId: null,
  dentistId: null,
  locationId: null,
  date: null,
  time: null,
  patient: { name: "", phone: "", email: "", notes: "", firstVisit: true },
};

export const STEPS = ["Servicio", "Dentista", "Fecha y hora", "Datos", "Confirmación"] as const;
const STEPS_EN = ["Service", "Dentist", "Date & time", "Details", "Confirmation"] as const;
export const stepsFor = (lang: Lang): readonly string[] => (lang === "en" ? STEPS_EN : STEPS);

/* ------------------------------------------------------------------ fechas */

export function toISODate(d: Date) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function fromISODate(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function formatLongDate(iso: string, lang: Lang = "es") {
  return new Intl.DateTimeFormat(lang === "en" ? "en-US" : "es-US", { weekday: "long", day: "numeric", month: "long" }).format(fromISODate(iso));
}

/** Próximos `count` días a partir de mañana. */
export function upcomingDays(count = 14, from = new Date()) {
  const days: string[] = [];
  const d = new Date(from.getFullYear(), from.getMonth(), from.getDate() + 1);
  for (let i = 0; i < count; i++) {
    days.push(toISODate(d));
    d.setDate(d.getDate() + 1);
  }
  return days;
}

/* ------------------------------------------------------------- disponibilidad */

function hash(input: string) {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

const toMinutes = (t: string) => {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
};
const toTime = (min: number) => `${String(Math.floor(min / 60)).padStart(2, "0")}:${String(min % 60).padStart(2, "0")}`;

export function dentistsFor(serviceId: string | null): Dentist[] {
  if (!serviceId) return dentists;
  return dentists.filter((d) => d.serviceIds.includes(serviceId));
}

/** Sedes donde puede atenderte la combinación servicio + dentista. */
export function locationsFor(serviceId: string | null, dentistId: string | null): Location[] {
  const pool = dentistId && dentistId !== "any" ? [getDentist(dentistId)!].filter(Boolean) : dentistsFor(serviceId);
  const ids = new Set(pool.flatMap((d) => d.locationIds));
  return [...ids].map((id) => getLocation(id)!).filter(Boolean);
}

export type Slot = { time: string; dentistId: string; available: boolean };

/**
 * Huecos de un día. Mock determinista: el mismo día siempre muestra los mismos
 * huecos ocupados, para que la demo sea estable entre recargas.
 */
export function getAvailability(params: {
  serviceId: string;
  dentistId: string; // id o "any"
  locationId: string;
  date: string;
}): Slot[] {
  const location = getLocation(params.locationId);
  const service = getService(params.serviceId);
  if (!location || !service) return [];
  const weekday = fromISODate(params.date).getDay() as Weekday;
  const hours = location.hours[weekday];
  if (!hours) return [];

  const candidates = (params.dentistId === "any" ? dentistsFor(service.id) : [getDentist(params.dentistId)!])
    .filter(Boolean)
    .filter((d) => d.locationIds.includes(location.id) && d.days.includes(weekday));
  if (!candidates.length) return [];

  const step = 30;
  const open = toMinutes(hours[0]);
  const close = toMinutes(hours[1]) - service.durationMin;
  const lunch = [toMinutes("14:00"), toMinutes("15:00")];
  const booked = getStoredBookings().filter((b) => b.status === "confirmada" && b.date === params.date && b.locationId === location.id);

  const slots: Slot[] = [];
  for (let m = open; m <= close; m += step) {
    if (m >= lunch[0] && m < lunch[1]) continue;
    const time = toTime(m);
    const free = candidates.find((d) => {
      const taken = hash(`${params.date}|${time}|${d.id}`) % 100 < 42;
      const mine = booked.some((b) => b.time === time && b.dentistId === d.id);
      return !taken && !mine;
    });
    slots.push({ time, dentistId: free?.id ?? candidates[0].id, available: Boolean(free) });
  }
  return slots;
}

/** ¿Hay algún hueco ese día? Se usa para atenuar días sin disponibilidad. */
export function dayHasAvailability(params: Omit<Parameters<typeof getAvailability>[0], "date">, date: string) {
  return getAvailability({ ...params, date }).some((s) => s.available);
}

/* ------------------------------------------------------------- validación */

export function validatePatient(p: BookingDraft["patient"], lang: Lang = "es") {
  const m = M[lang];
  const errors: Partial<Record<keyof BookingDraft["patient"], string>> = {};
  const name = p.name.trim();
  if (name.length < 3) errors.name = m.name;
  else if (name.length > LIMITS.name || /[<>{}]|https?:\/\//i.test(name)) errors.name = m.nameBad;
  const digits = p.phone.replace(/[^\d]/g, "");
  if (digits.length < 10 || digits.length > 13 || p.phone.length > LIMITS.phone || /[^\d\s()+.-]/.test(p.phone)) {
    errors.phone = m.phone;
  }
  if (!EMAIL_RE.test(p.email.trim()) || p.email.length > LIMITS.email) errors.email = m.email;
  if (p.notes.length > LIMITS.notes) errors.notes = m.notes(LIMITS.notes);
  return errors;
}

type BookingRequest = {
  draft?: Partial<BookingDraft> & { patient?: Partial<BookingDraft["patient"]> };
  consent?: unknown;
};

/**
 * Validación de servidor: no se fía de nada de lo que manda el navegador.
 * Comprueba que servicio, dentista, sede, fecha y hora existen y que el hueco
 * sigue libre, y normaliza los datos del paciente. Devuelve la cita lista o los errores.
 */
export function validateBookingRequest(body: BookingRequest, now = new Date(), lang: Lang = "es"):
  | { ok: true; booking: Omit<Booking, "code" | "createdAt" | "status"> }
  | { ok: false; errors: Record<string, string> } {
  const d = body.draft ?? {};
  const s = (v: unknown, max: number) => (typeof v === "string" ? v.slice(0, max) : "");
  const patient: BookingDraft["patient"] = {
    name: s(d.patient?.name, 200).trim().replace(/\s+/g, " "),
    phone: s(d.patient?.phone, 40).trim(),
    email: s(d.patient?.email, 300).trim().toLowerCase(),
    notes: s(d.patient?.notes, 2000).trim(),
    firstVisit: d.patient?.firstVisit === true,
  };
  const m = M[lang];
  const errors: Record<string, string> = { ...validatePatient(patient, lang) };
  if (body.consent !== true) errors.consent = m.consent;

  const service = getService(typeof d.serviceId === "string" ? d.serviceId : undefined);
  const location = getLocation(typeof d.locationId === "string" ? d.locationId : undefined);
  const dentistId = d.dentistId === "any" ? "any" : getDentist(typeof d.dentistId === "string" ? d.dentistId : undefined)?.id;
  const date = typeof d.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d.date) ? d.date : null;
  const time = typeof d.time === "string" && /^\d{2}:\d{2}$/.test(d.time) ? d.time : null;

  if (!service || !location || !dentistId || !date || !time) {
    errors.slot = m.missing;
    return { ok: false, errors };
  }
  // Ventana permitida: de ayer (margen de zona horaria) a 60 días vista.
  const day = fromISODate(date).getTime();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  if (Number.isNaN(day) || day < today - 86_400_000 || day > today + 60 * 86_400_000) {
    errors.slot = m.window;
  }
  const slot = getAvailability({ serviceId: service.id, dentistId, locationId: location.id, date }).find((x) => x.time === time);
  if (!slot?.available) errors.slot = m.taken;
  if (Object.keys(errors).length) return { ok: false, errors };

  return {
    ok: true,
    booking: { serviceId: service.id, dentistId: slot!.dentistId, locationId: location.id, date, time, patient },
  };
}

/* ------------------------------------------------------------- confirmación */

export function makeBookingCode(seed = `${Date.now()}-${Math.random()}`) {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let n = hash(seed);
  let out = "";
  for (let i = 0; i < 6; i++) {
    out += alphabet[n % alphabet.length];
    n = (Math.floor(n / alphabet.length) ^ hash(out + seed)) >>> 0;
  }
  return `ALV-${out.slice(0, 3)}-${out.slice(3)}`;
}

/** Simula la llamada al backend. Sustituir por `fetch('/api/bookings', …)`. */
export class BookingError extends Error {
  constructor(public errors: Record<string, string>) {
    super(Object.values(errors)[0] ?? M.es.server);
  }
}

/**
 * Envía la reserva al servidor (que la valida de nuevo) y guarda la copia local.
 * `antiSpam` lleva el honeypot y la hora a la que se mostró el formulario.
 */
export async function submitBooking(
  draft: BookingDraft,
  consent: boolean,
  antiSpam: { website: string; startedAt: number },
  lang: Lang = "es",
): Promise<Booking> {
  const m = M[lang];
  let res: Response;
  try {
    res = await fetch("/api/bookings", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ draft, consent, lang, ...antiSpam }),
    });
  } catch {
    throw new BookingError({ network: m.network });
  }
  const data = (await res.json().catch(() => null)) as { booking?: Booking; errors?: Record<string, string> } | null;
  if (res.status === 429) throw new BookingError({ rate: m.rate });
  if (!res.ok || !data?.booking) throw new BookingError(data?.errors ?? { server: m.server });
  saveBooking(data.booking);
  return data.booking;
}

/* ------------------------------------------------------------- gestión local */

const STORAGE_KEY = "alvea.bookings.v1";

export function getStoredBookings(): Booking[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Booking[]) : [];
  } catch {
    return [];
  }
}

function writeBookings(list: Booking[]) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  window.dispatchEvent(new Event("alvea:bookings"));
}

export function saveBooking(b: Booking) {
  writeBookings([b, ...getStoredBookings().filter((x) => x.code !== b.code)]);
}

export function cancelBooking(code: string) {
  writeBookings(getStoredBookings().map((b) => (b.code === code ? { ...b, status: "cancelada" } : b)));
}

export function removeBooking(code: string) {
  writeBookings(getStoredBookings().filter((b) => b.code !== code));
}

/* ------------------------------------------------------------- calendario / WhatsApp */

function bookingRange(b: Pick<Booking, "date" | "time" | "serviceId">) {
  const service = getService(b.serviceId);
  const start = fromISODate(b.date);
  const [h, m] = b.time.split(":").map(Number);
  start.setHours(h, m, 0, 0);
  const end = new Date(start.getTime() + (service?.durationMin ?? 30) * 60_000);
  return { start, end };
}

const stamp = (d: Date) =>
  `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}T${String(d.getHours()).padStart(2, "0")}${String(d.getMinutes()).padStart(2, "0")}00`;

function describe(b: Booking, lang: Lang) {
  const m = M[lang];
  const service = findService(lang, b.serviceId);
  const dentist = findDentist(lang, b.dentistId);
  const location = findLocation(lang, b.locationId);
  return {
    title: `${service?.name ?? m.appt} · ${clinic.name}`,
    details: `${m.code} ${b.code}. ${dentist?.name ?? ""}. ${m.arrive} ${location?.phone ?? clinic.mainPhone}.`,
    where: location ? `${location.name}, ${location.address}, ${location.postalCode}` : clinic.city,
  };
}

export function googleCalendarUrl(b: Booking, lang: Lang = "es") {
  const { start, end } = bookingRange(b);
  const d = describe(b, lang);
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: d.title,
    dates: `${stamp(start)}/${stamp(end)}`,
    details: d.details,
    location: d.where,
    ctz: clinic.timeZone,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function icsDataUrl(b: Booking, lang: Lang = "es") {
  const { start, end } = bookingRange(b);
  const d = describe(b, lang);
  const esc = (s: string) => s.replace(/[,;\\]/g, (c) => `\\${c}`);
  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Alvea//Reservas//ES",
    "BEGIN:VEVENT",
    `UID:${b.code}@alvea.dental`,
    `DTSTAMP:${stamp(new Date())}`,
    `DTSTART;TZID=${clinic.timeZone}:${stamp(start)}`,
    `DTEND;TZID=${clinic.timeZone}:${stamp(end)}`,
    `SUMMARY:${esc(d.title)}`,
    `DESCRIPTION:${esc(d.details)}`,
    `LOCATION:${esc(d.where)}`,
    "BEGIN:VALARM",
    "TRIGGER:-PT24H",
    "ACTION:DISPLAY",
    `DESCRIPTION:${M[lang].reminder}`,
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
  return `data:text/calendar;charset=utf-8,${encodeURIComponent(ics)}`;
}

export function whatsappUrl(b: Booking, lang: Lang = "es") {
  const location = findLocation(lang, b.locationId);
  const service = findService(lang, b.serviceId);
  const text = M[lang].wa(b.code, service?.name ?? "", formatLongDate(b.date, lang), formatTime(b.time), location?.name ?? "");
  return `https://wa.me/${location?.whatsapp ?? clinic.mainWhatsapp}?text=${encodeURIComponent(text)}`;
}
