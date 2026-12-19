/**
 * Confirmación de citas. Todo se valida aquí, en el servidor:
 * origen, límite por IP, tamaño del cuerpo, honeypot/tiempo y datos de la cita.
 */
import { makeBookingCode, validateBookingRequest, type Booking } from "@/lib/booking";
import { guard, isBot, readJson } from "@/lib/security";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const blocked = guard(req, "bookings", 8, 10 * 60_000);
  if (blocked) return blocked;

  const body = await readJson<Record<string, unknown>>(req, 8_000);
  if (!body) return Response.json({ errors: { server: "Petición no válida." } }, { status: 400 });

  if (isBot(body.website, body.startedAt, 3000)) {
    return Response.json({ errors: { server: "No hemos podido verificar el envío. Llámanos y te ayudamos." } }, { status: 400 });
  }

  const result = validateBookingRequest(body as Parameters<typeof validateBookingRequest>[0]);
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
