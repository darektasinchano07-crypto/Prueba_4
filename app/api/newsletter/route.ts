/**
 * Alta en el boletín. Valida en servidor, filtra bots y limita por IP.
 * Conecta aquí tu proveedor (Mailchimp, Brevo, Resend…) con su clave en .env.
 */
import { guard, isBot, readJson, str } from "@/lib/security";
import { EMAIL_RE } from "@/lib/validation";

export const runtime = "nodejs";

type Body = { email?: unknown; consent?: unknown; lang?: unknown; website?: unknown; startedAt?: unknown };

const MSG = {
  es: { email: "Escribe un email válido, por ejemplo nombre@correo.com.", consent: "Necesitamos tu consentimiento para enviarte el boletín." },
  en: { email: "Enter a valid email, e.g. name@email.com.", consent: "We need your consent to send you the newsletter." },
};

export async function POST(req: Request) {
  const blocked = guard(req, "newsletter", 5, 10 * 60_000);
  if (blocked) return blocked;

  const body = await readJson<Body>(req, 2_000);
  if (!body) return Response.json({ error: "bad_request" }, { status: 400 });

  // A un bot le respondemos "ok" para no darle pistas, pero no guardamos nada.
  if (isBot(body.website, body.startedAt, 1500)) return Response.json({ ok: true });

  const m = MSG[body.lang === "en" ? "en" : "es"];
  const email = str(body.email, 254).trim().toLowerCase();
  const errors: Record<string, string> = {};
  if (!EMAIL_RE.test(email)) errors.email = m.email;
  if (body.consent !== true) errors.consent = m.consent;
  if (Object.keys(errors).length) return Response.json({ errors }, { status: 422 });

  // TODO: enviar `email` al proveedor de email marketing (doble opt-in recomendado).
  return Response.json({ ok: true });
}
