/**
 * Asistente con LLM (opcional). Se activa con la variable de entorno
 * ANTHROPIC_API_KEY. Sin ella responde { enabled: false } y el widget usa las respuestas
 * locales de lib/assistant.ts.
 */
import Anthropic from "@anthropic-ai/sdk";
import { clinicContext } from "@/lib/assistant";
import type { Lang } from "@/lib/i18n";
import { guard, readJson } from "@/lib/security";

export const runtime = "nodejs";

type ChatTurn = { role: "user" | "assistant"; content: string };

const RULES = `Eres el asistente web de una clínica dental en Los Ángeles, California (precios en USD). Respondes en 1–4 frases cortas y claras.
Solo usas los datos de la clínica que aparecen abajo; si no está ahí, dilo y ofrece el teléfono.
No das diagnósticos ni indicaciones médicas personalizadas: orientas y recomiendas una valoración en consulta.
Ante dolor intenso, fiebre, hinchazón que crece o dificultad para tragar o respirar, recomienda llamar al teléfono de urgencias de la clínica o al 911.`;

// Un prompt por idioma (los datos de la clínica ya vienen traducidos) para que la caché sirva en ambos.
const SYSTEM: Record<Lang, string> = {
  es: `${RULES}
Responde en español, salvo que el paciente escriba en otro idioma. Para reservar, remite a la página /reservar.

DATOS DE LA CLÍNICA (JSON):
${clinicContext("es")}`,
  en: `${RULES}
Responde en inglés (English), salvo que el paciente escriba en otro idioma. Para reservar, remite a la página /en/reservar.

DATOS DE LA CLÍNICA (JSON):
${clinicContext("en")}`,
};

export async function POST(req: Request) {
  // Origen + 20 mensajes por IP cada 10 minutos, para que nadie gaste la clave.
  const blocked = guard(req, "assistant", 20, 10 * 60_000);
  if (blocked) return blocked;

  if (!process.env.ANTHROPIC_API_KEY) {
    // 200 para no ensuciar la consola: el widget lee `enabled` y usa respuestas locales.
    return Response.json({ enabled: false });
  }

  let messages: ChatTurn[];
  let lang: Lang = "es";
  try {
    const body = await readJson<{ messages?: ChatTurn[]; lang?: unknown }>(req, 40_000);
    if (!body || !Array.isArray(body.messages)) throw new Error("bad");
    if (body.lang === "en") lang = "en";
    messages = body.messages
      .filter((m) => (m.role === "user" || m.role === "assistant") && typeof m.content === "string" && m.content.trim())
      .slice(-12)
      .map((m) => ({ role: m.role, content: m.content.slice(0, 1000) }));
    // La conversación debe empezar por el usuario.
    while (messages.length && messages[0].role !== "user") messages.shift();
    if (!messages.length) throw new Error("empty");
  } catch {
    return Response.json({ error: "bad_request" }, { status: 400 });
  }

  const client = new Anthropic();
  try {
    const response = await client.beta.messages.create({
      model: "claude-opus-5-5",
      max_tokens: 2000,
      output_config: { effort: "low" },
      // Si el modelo declina una petición, la API la reintenta en un modelo alternativo.
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      system: [{ type: "text", text: SYSTEM[lang], cache_control: { type: "ephemeral" } }],
      messages,
    });

    if (response.stop_reason === "refusal") {
      return Response.json({ text: "No puedo ayudarte con eso por aquí. Llámanos y lo vemos contigo." });
    }
    const text = response.content
      .flatMap((b) => (b.type === "text" ? [b.text] : []))
      .join("\n")
      .trim();
    return Response.json({ text: text || "¿Puedes reformular la pregunta?" });
  } catch (error) {
    if (error instanceof Anthropic.RateLimitError) {
      return Response.json({ error: "rate_limited" }, { status: 429 });
    }
    if (error instanceof Anthropic.APIError) {
      console.error("assistant api error", error.status, error.message);
      return Response.json({ error: "upstream" }, { status: 502 });
    }
    throw error;
  }
}
