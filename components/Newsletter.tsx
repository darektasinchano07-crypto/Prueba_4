"use client";

import { useState } from "react";
import { ArrowRight, Check } from "lucide-react";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function Newsletter() {
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!EMAIL.test(email.trim())) return setError("Escribe un email válido, por ejemplo nombre@correo.com.");
    if (!consent) return setError("Necesitamos tu consentimiento para enviarte el boletín.");
    setError(null);
    setState("sending");
    // Conecta aquí tu proveedor (Mailchimp, Brevo, Resend…).
    await new Promise((r) => setTimeout(r, 500));
    setState("done");
  };

  if (state === "done") {
    return (
      <p className="flex items-center gap-2 text-[15px]" role="status">
        <Check className="size-4 text-ok" aria-hidden /> Suscrito. Un email al trimestre, sin spam.
      </p>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="grid gap-3">
      <label htmlFor="nl-email" className="text-[14px] font-medium">
        Boletín trimestral <span className="font-normal text-mute">· consejos y promociones</span>
      </label>
      <div className="flex gap-2">
        <input
          id="nl-email"
          type="email"
          inputMode="email"
          autoComplete="email"
          placeholder="tu@email.com"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (error) setError(null);
          }}
          aria-invalid={Boolean(error) && !EMAIL.test(email.trim())}
          aria-describedby={error ? "nl-error" : undefined}
          className="field h-12 rounded-full"
        />
        <button type="submit" disabled={state === "sending"} className="btn btn-primary group h-12 shrink-0 px-5" aria-label="Suscribirme">
          {state === "sending" ? "…" : <ArrowRight className="arrow size-4" />}
        </button>
      </div>
      <label className="flex items-start gap-2 text-[13px] text-ink-2">
        <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5 size-4 accent-[var(--color-accent)]" />
        Acepto recibir comunicaciones y la política de privacidad.
      </label>
      {error ? (
        <p id="nl-error" role="alert" className="text-[13px] text-warn">
          {error}
        </p>
      ) : null}
    </form>
  );
}
