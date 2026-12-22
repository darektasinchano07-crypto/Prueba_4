"use client";

import { useState } from "react";
import { ArrowRight, Check } from "lucide-react";
import { EMAIL_RE as EMAIL } from "@/lib/validation";

import type { Lang } from "@/lib/i18n";

const T = {
  es: {
    email: "Escribe un email válido, por ejemplo nombre@correo.com.",
    consent: "Necesitamos tu consentimiento para enviarte el boletín.",
    rate: "Demasiados intentos. Prueba más tarde.",
    fail: "No se pudo completar la suscripción.",
    offline: "Sin conexión. Inténtalo de nuevo.",
    done: "Suscrito. Un email al trimestre, sin spam.",
    label: "Boletín trimestral",
    labelSub: "· consejos y promociones",
    ph: "tu@email.com",
    submit: "Suscribirme",
    accept: "Acepto recibir comunicaciones y la",
    privacy: "política de privacidad [PENDIENTE]",
    honeypot: "Deja este campo vacío",
  },
  en: {
    email: "Enter a valid email, e.g. name@email.com.",
    consent: "We need your consent to send you the newsletter.",
    rate: "Too many attempts. Try again later.",
    fail: "We couldn't complete your subscription.",
    offline: "No connection. Please try again.",
    done: "Subscribed. One email per quarter, no spam.",
    label: "Quarterly newsletter",
    labelSub: "· tips and offers",
    ph: "you@email.com",
    submit: "Subscribe",
    accept: "I agree to receive emails and accept the",
    privacy: "privacy policy [PENDING]",
    honeypot: "Leave this field empty",
  },
};

export function Newsletter({ lang }: { lang: Lang }) {
  const t = T[lang];
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  const [honeypot, setHoneypot] = useState("");
  const [startedAt] = useState(() => Date.now());

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!EMAIL.test(email.trim())) return setError(t.email);
    if (!consent) return setError(t.consent);
    setError(null);
    setState("sending");
    try {
      // El servidor vuelve a validar, filtra bots y limita intentos por IP.
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email: email.trim(), consent, lang, website: honeypot, startedAt }),
      });
      const data = (await res.json().catch(() => null)) as { ok?: boolean; errors?: Record<string, string> } | null;
      if (!res.ok || !data?.ok) {
        setState("idle");
        return setError(res.status === 429 ? t.rate : (Object.values(data?.errors ?? {})[0] ?? t.fail));
      }
      setState("done");
    } catch {
      setState("idle");
      setError(t.offline);
    }
  };

  if (state === "done") {
    return (
      <p className="flex items-center gap-2 text-[15px]" role="status">
        <Check className="size-4 text-ok" aria-hidden /> {t.done}
      </p>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="relative grid gap-3">
      <label htmlFor="nl-email" className="text-[14px] font-medium">
        {t.label} <span className="font-normal text-mute">{t.labelSub}</span>
      </label>
      <div className="flex gap-2">
        <input
          id="nl-email"
          type="email"
          inputMode="email"
          autoComplete="email"
          placeholder={t.ph}
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (error) setError(null);
          }}
          aria-invalid={Boolean(error) && !EMAIL.test(email.trim())}
          aria-describedby={error ? "nl-error" : undefined}
          maxLength={254}
          className="field h-12 rounded-full"
        />
        <button type="submit" disabled={state === "sending"} className="btn btn-primary group h-12 shrink-0 px-5" aria-label={t.submit}>
          {state === "sending" ? "…" : <ArrowRight className="arrow size-4" />}
        </button>
      </div>
      <label className="flex items-start gap-2 text-[13px] text-ink-2">
        <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5 size-4 accent-[var(--color-accent)]" />
        <span>
          {t.accept}{" "}
          <a href="#" className="underline underline-offset-4">{t.privacy}</a>.
        </span>
      </label>
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor="nl-website">{t.honeypot}</label>
        <input id="nl-website" name="website" tabIndex={-1} autoComplete="off" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} />
      </div>
      {error ? (
        <p id="nl-error" role="alert" className="text-[13px] text-warn">
          {error}
        </p>
      ) : null}
    </form>
  );
}
