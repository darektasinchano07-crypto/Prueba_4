/**
 * Utilidades de seguridad para las rutas /api/*. Solo servidor.
 *
 * - sameOrigin: rechaza peticiones que no vienen de esta web (CSRF y bots simples).
 * - rateLimit: límite por IP en memoria. Sirve para una sola instancia; en serverless
 *   con varias instancias, sustitúyelo por un almacén compartido (Upstash, Redis…).
 * - readJson: lee el cuerpo con tamaño máximo.
 * - isBot: honeypot + tiempo mínimo de rellenado.
 */

type Bucket = { count: number; reset: number };
const buckets = new Map<string, Bucket>();

export function clientIp(req: Request) {
  const fwd = req.headers.get("x-forwarded-for");
  return (fwd?.split(",")[0] ?? req.headers.get("x-real-ip") ?? "local").trim();
}

export function rateLimit(req: Request, scope: string, limit: number, windowMs: number) {
  const key = `${scope}:${clientIp(req)}`;
  const now = Date.now();
  const b = buckets.get(key);
  if (!b || b.reset < now) {
    buckets.set(key, { count: 1, reset: now + windowMs });
    if (buckets.size > 10_000) {
      for (const [k, v] of buckets) if (v.reset < now) buckets.delete(k);
    }
    return { ok: true, retryAfter: 0 };
  }
  b.count += 1;
  return { ok: b.count <= limit, retryAfter: Math.ceil((b.reset - now) / 1000) };
}

export function sameOrigin(req: Request) {
  const origin = req.headers.get("origin");
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  if (!origin || !host) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

export async function readJson<T>(req: Request, maxBytes = 16_000): Promise<T | null> {
  if (!req.headers.get("content-type")?.includes("application/json")) return null;
  const text = await req.text();
  if (text.length > maxBytes) return null;
  try {
    return JSON.parse(text) as T;
  } catch {
    return null;
  }
}

/** Honeypot relleno o formulario enviado en menos de `minMs` desde que se mostró. */
export function isBot(hp: unknown, startedAt: unknown, minMs = 2500) {
  if (typeof hp === "string" && hp.trim() !== "") return true;
  if (typeof startedAt !== "number" || !Number.isFinite(startedAt)) return true;
  const elapsed = Date.now() - startedAt;
  return elapsed < minMs || elapsed > 1000 * 60 * 60 * 6;
}

/** Comprobación común al inicio de cada ruta. Devuelve una Response si hay que cortar. */
export function guard(req: Request, scope: string, limit: number, windowMs: number): Response | null {
  if (!sameOrigin(req)) return Response.json({ error: "forbidden" }, { status: 403 });
  const rl = rateLimit(req, scope, limit, windowMs);
  if (!rl.ok) {
    return Response.json({ error: "rate_limited" }, { status: 429, headers: { "retry-after": String(rl.retryAfter) } });
  }
  return null;
}

export const str = (v: unknown, max: number) => (typeof v === "string" ? v.slice(0, max) : "");
