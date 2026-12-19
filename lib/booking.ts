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

export function formatLongDate(iso: string) {
  return new Intl.DateTimeFormat("es-US", { weekday: "long", day: "numeric", month: "long" }).format(fromISODate(iso));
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

export function validatePatient(p: BookingDraft["patient"]) {
  const errors: Partial<Record<keyof BookingDraft["patient"], string>> = {};
  const name = p.name.trim();
  if (name.length < 3) errors.name = "Escribe tu nombre y apellido.";
  else if (name.length > LIMITS.name || /[<>{}]|https?:\/\//i.test(name)) errors.name = "Revisa el nombre (sin enlaces ni símbolos raros).";
  const digits = p.phone.replace(/[^\d]/g, "");
  if (digits.length < 10 || digits.length > 13 || p.phone.length > LIMITS.phone || /[^\d\s()+.-]/.test(p.phone)) {
    errors.phone = "Teléfono de 10 cifras, p. ej. (323) 555-0148.";
  }
  if (!EMAIL_RE.test(p.email.trim()) || p.email.length > LIMITS.email) errors.email = "Revisa el formato del email.";
  if (p.notes.length > LIMITS.notes) errors.notes = `Máximo ${LIMITS.notes} caracteres.`;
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
export function validateBookingRequest(body: BookingRequest, now = new Date()):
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
  const errors: Record<string, string> = { ...validatePatient(patient) };
  if (body.consent !== true) errors.consent = "Necesario para reservar.";

  const service = getService(typeof d.serviceId === "string" ? d.serviceId : undefined);
  const location = getLocation(typeof d.locationId === "string" ? d.locationId : undefined);
  const dentistId = d.dentistId === "any" ? "any" : getDentist(typeof d.dentistId === "string" ? d.dentistId : undefined)?.id;
  const date = typeof d.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d.date) ? d.date : null;
  const time = typeof d.time === "string" && /^\d{2}:\d{2}$/.test(d.time) ? d.time : null;

  if (!service || !location || !dentistId || !date || !time) {
    errors.slot = "Faltan datos de la cita o no son válidos.";
    return { ok: false, errors };
  }
  // Ventana permitida: de ayer (margen de zona horaria) a 60 días vista.
  const day = fromISODate(date).getTime();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  if (Number.isNaN(day) || day < today - 86_400_000 || day > today + 60 * 86_400_000) {
    errors.slot = "La fecha está fuera del periodo de reserva.";
  }
  const slot = getAvailability({ serviceId: service.id, dentistId, locationId: location.id, date }).find((x) => x.time === time);
  if (!slot?.available) errors.slot = "Ese hueco ya no está disponible. Elige otra hora.";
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
    super(Object.values(errors)[0] ?? "No se pudo confirmar la cita.");
  }
}

/**
 * Envía la reserva al servidor (que la valida de nuevo) y guarda la copia local.
 * `antiSpam` lleva el honeypot y la hora a la que se mostró el formulario.
 */
export async function submitBooking(draft: BookingDraft, consent: boolean, antiSpam: { website: string; startedAt: number }): Promise<Booking> {
  let res: Response;
  try {
    res = await fetch("/api/bookings", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ draft, consent, ...antiSpam }),
    });
  } catch {
    throw new BookingError({ network: "Sin conexión. Inténtalo de nuevo o llámanos." });
  }
  const data = (await res.json().catch(() => null)) as { booking?: Booking; errors?: Record<string, string> } | null;
  if (res.status === 429) throw new BookingError({ rate: "Demasiados intentos. Espera unos minutos o llámanos." });
  if (!res.ok || !data?.booking) throw new BookingError(data?.errors ?? { server: "No se pudo confirmar la cita. Llámanos y te ayudamos." });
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

function describe(b: Booking) {
  const service = getService(b.serviceId);
  const dentist = getDentist(b.dentistId);
  const location = getLocation(b.locationId);
  return {
    title: `${service?.name ?? "Cita"} · ${clinic.name}`,
    details: `Código ${b.code}. ${dentist?.name ?? ""}. Llega 10 minutos antes y trae tu tarjeta del seguro. Para cambios: ${location?.phone ?? clinic.mainPhone}.`,
    where: location ? `${location.name}, ${location.address}, ${location.postalCode}` : clinic.city,
  };
}

export function googleCalendarUrl(b: Booking) {
  const { start, end } = bookingRange(b);
  const d = describe(b);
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

export function icsDataUrl(b: Booking) {
  const { start, end } = bookingRange(b);
  const d = describe(b);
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
    "DESCRIPTION:Recordatorio de cita",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
  return `data:text/calendar;charset=utf-8,${encodeURIComponent(ics)}`;
}

export function whatsappUrl(b: Booking) {
  const location = getLocation(b.locationId);
  const service = getService(b.serviceId);
  const text = `Hola, tengo la cita ${b.code} (${service?.name}) el ${formatLongDate(b.date)} a las ${formatTime(b.time)} en ${location?.name}. Quería confirmarla.`;
  return `https://wa.me/${location?.whatsapp ?? clinic.mainWhatsapp}?text=${encodeURIComponent(text)}`;
}
