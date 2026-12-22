/**
 * Confirmación de citas. Todo se valida aquí, en el servidor:
 * origen, límite por IP, tamaño del cuerpo, honeypot/tiempo y datos de la cita.
 */
import { bookingMessages, makeBookingCode, validateBookingRequest, type Booking } from "@/lib/booking";
import type { Lang } from "@/lib/i18n";
import { guard, isBot, readJson } from "@/lib/security";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const blocked = guard(req, "bookings", 8, 10 * 60_000);
  if (blocked) return blocked;

  const body = await readJson<Record<string, unknown>>(req, 8_000);
  const lang: Lang = body?.lang === "en" ? "en" : "es";
  const m = bookingMessages(lang);
  if (!body) return Response.json({ errors: { server: m.bad } }, { status: 400 });

  if (isBot(body.website, body.startedAt, 3000)) {
    return Response.json({ errors: { server: m.spam } }, { status: 400 });
  }

  const result = validateBookingRequest(body as Parameters<typeof validateBookingRequest>[0], new Date(), lang);
  if (!result.ok) return Response.json({ errors: result.errors }, { status: 422 });

  const booking: Booking = {
    ...result.booking,
    code: makeBookingCode(),
    createdAt: new Date().toISOString(),
    status: "confirmada",
  };
  // TODO: guardar en la agenda real (y enviar email/SMS). No registres datos del paciente en logs.
  return Response.json({ booking }, { status: 201 });
}
