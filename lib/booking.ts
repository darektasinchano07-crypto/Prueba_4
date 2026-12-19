/**
 * Lógica de reserva desacoplada de la UI.
 *
 * Hoy todo es local (huecos simulados + localStorage). Para conectar una agenda
 * real basta con reimplementar `getAvailability` y `submitBooking` llamando a
 * tu API (Doctoralia, Gesden, Clinic Cloud, Google Calendar…). La UI solo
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
  if (p.name.trim().length < 3) errors.name = "Escribe tu nombre y apellido.";
  const digits = p.phone.replace(/[^\d]/g, "");
  if (digits.length < 10 || digits.length > 13) errors.phone = "Teléfono de 10 cifras, p. ej. (323) 555-0148.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(p.email.trim())) errors.email = "Revisa el formato del email.";
  return errors;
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
export async function submitBooking(draft: BookingDraft, resolvedDentistId: string): Promise<Booking> {
  if (!draft.serviceId || !draft.locationId || !draft.date || !draft.time) {
    throw new Error("Reserva incompleta");
  }
  await new Promise((r) => setTimeout(r, 650));
  const booking: Booking = {
    code: makeBookingCode(),
    serviceId: draft.serviceId,
    dentistId: resolvedDentistId,
    locationId: draft.locationId,
    date: draft.date,
    time: draft.time,
    patient: { ...draft.patient, name: draft.patient.name.trim(), email: draft.patient.email.trim() },
    createdAt: new Date().toISOString(),
    status: "confirmada",
  };
  saveBooking(booking);
  return booking;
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
