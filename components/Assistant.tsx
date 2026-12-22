"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, MessageCircle, Send, X } from "lucide-react";
import { chipsFor, greetingFor, replyForChip, replyForText, type AssistantAction, type ChipId } from "@/lib/assistant";
import type { Lang } from "@/lib/i18n";

type Msg = { id: number; role: "user" | "assistant"; text: string; actions?: AssistantAction[] };

let seq = 1;
const GREETING_ID = 0;

const T = {
  es: {
    close: "Cerrar",
    trigger: "¿Dudas? Pregúntanos",
    dialog: "Asistente de la clínica",
    title: "Recepción online",
    sub: "Respuesta al momento · ES · EN",
    closeAria: "Cerrar asistente",
    typing: "Escribiendo",
    ph: "¿Cuánto cuesta un implante?",
    send: "Enviar",
    chips: "Preguntas rápidas",
    input: "Escribe tu pregunta",
  },
  en: {
    close: "Close",
    trigger: "Questions? Ask us",
    dialog: "Clinic assistant",
    title: "Online front desk",
    sub: "Instant replies · EN · ES",
    closeAria: "Close assistant",
    typing: "Typing",
    ph: "How much is an implant?",
    send: "Send",
    chips: "Quick questions",
    input: "Type your question",
  },
};

export function Assistant({ lang }: { lang: Lang }) {
  const t = T[lang];
  const quickChips = chipsFor(lang);
  const greeting: Msg = { id: GREETING_ID, role: "assistant", text: greetingFor(lang) };
  const [open, setOpen] = useState(false);
  const onBooking = /^(\/en)?\/reservar/.test(usePathname() ?? "");
  const [messages, setMessages] = useState<Msg[]>([greeting]);
  const [input, setInput] = useState("");
  const [thinking, setThinking] = useState(false);
  const llm = useRef<"unknown" | "on" | "off">("unknown");
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  // Otros componentes (p. ej. el bloque de FAQ) pueden abrir el asistente.
  useEffect(() => {
    const openIt = () => setOpen(true);
    window.addEventListener("alvea:assistant", openIt);
    return () => window.removeEventListener("alvea:assistant", openIt);
  }, []);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, thinking]);

  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const push = (m: Omit<Msg, "id">) => setMessages((prev) => [...prev, { ...m, id: seq++ }]);

  const onChip = (id: ChipId, label: string) => {
    push({ role: "user", text: label });
    push({ role: "assistant", ...replyForChip(id, lang) });
  };

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = input.trim();
    if (!text || thinking) return;
    setInput("");
    const history = [...messages, { id: seq, role: "user" as const, text }];
    push({ role: "user", text });

    if (llm.current !== "off") {
      setThinking(true);
      try {
        const res = await fetch("/api/assistant", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ lang, messages: history.filter((m) => m.id !== GREETING_ID).map((m) => ({ role: m.role, content: m.text })) }),
        });
        const data = res.ok ? ((await res.json()) as { enabled?: boolean; text?: string }) : null;
        if (data?.enabled === false) llm.current = "off";
        if (data?.text) {
          llm.current = "on";
          setThinking(false);
          push({ role: "assistant", text: data.text, actions: replyForText(text, lang).actions });
          return;
        }
      } catch {
        /* cae a respuestas locales */
      }
      setThinking(false);
    }
    push({ role: "assistant", ...replyForText(text, lang) });
  };

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls="assistant-panel"
        className={`group fixed right-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-50 flex ${open ? "max-sm:hidden" : ""} ${onBooking ? "max-lg:bottom-[calc(4.5rem+env(safe-area-inset-bottom))]" : ""} h-14 items-center gap-2.5 rounded-full bg-ink pr-5 pl-2 text-[14px] font-medium text-paper shadow-[var(--shadow-lift)] transition-[scale,background-color] duration-200 hover:bg-accent-deep active:scale-[0.97] md:right-6 md:bottom-6`}
      >
        <span className="grid size-10 place-items-center rounded-full bg-sun text-ink transition-[rotate] duration-300 group-hover:-rotate-12">
          {open ? <X className="size-5" aria-hidden /> : <MessageCircle className="size-5" aria-hidden />}
        </span>
        {open ? t.close : t.trigger}
      </button>

      <div
        id="assistant-panel"
        role="dialog"
        aria-label={t.dialog}
        aria-modal="false"
        inert={!open}
        className={`fixed right-0 bottom-0 z-50 flex h-[min(640px,calc(100dvh-5rem))] w-full origin-bottom-right flex-col overflow-hidden rounded-t-[var(--radius-card)] bg-card shadow-[var(--shadow-lift)] transition-[opacity,translate,scale] duration-200 ease-[var(--ease-out)] sm:right-6 sm:bottom-24 sm:w-[390px] sm:rounded-[var(--radius-card)] ${
          open ? "translate-y-0 scale-100 opacity-100" : "pointer-events-none translate-y-3 scale-[0.96] opacity-0"
        }`}
      >
        <div className="relative flex items-center justify-between gap-3 overflow-hidden bg-paper-2 px-4 py-3.5">
          <span className="glow -top-10 -right-6 size-32" aria-hidden />
          <div className="relative flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-full bg-sun font-display text-[18px]">A</span>
            <div>
              <p className="text-[15px] font-medium">{t.title}</p>
              <p className="flex items-center gap-1.5 text-[12px] text-ink-2">
                <span className="size-1.5 rounded-full bg-sea" aria-hidden /> {t.sub}
              </p>
            </div>
          </div>
          <button type="button" onClick={() => setOpen(false)} className="relative grid size-10 place-items-center rounded-full bg-card transition-colors hover:bg-paper" aria-label={t.closeAria}>
            <X className="size-4" />
          </button>
        </div>

        <p className="px-4 pt-3 text-[12px] leading-snug text-mute">
          Orientación general, no es consejo médico. Ante una urgencia grave llama al 911.
        </p>

        <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto overscroll-contain px-4 py-3" aria-live="polite">
          {messages.map((m) => (
            <div key={m.id} className={`rise flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
              <div
                className={`max-w-[88%] px-3.5 py-2.5 text-[14px] leading-relaxed whitespace-pre-line ${
                  m.role === "user" ? "rounded-2xl rounded-br-md bg-ink text-paper" : "rounded-2xl rounded-bl-md bg-paper-2"
                }`}
              >
                {m.text}
                {m.actions?.length ? (
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {m.actions.map((a) => (
                      <Link
                        key={a.href + a.label}
                        href={a.href}
                        onClick={() => setOpen(false)}
                        className="inline-flex items-center gap-1 rounded-full bg-card px-2.5 py-1 text-[12px] font-medium shadow-[var(--shadow-soft)] transition-colors hover:bg-ink hover:text-paper"
                      >
                        {a.label} <ArrowUpRight className="size-3" aria-hidden />
                      </Link>
                    ))}
                  </div>
                ) : null}
              </div>
            </div>
          ))}
          {thinking ? (
            <p className="flex items-center gap-1 px-1 text-[13px] text-mute" aria-label={t.typing}>
              <span className="size-1.5 animate-bounce rounded-full bg-mute" />
              <span className="size-1.5 animate-bounce rounded-full bg-mute [animation-delay:120ms]" />
              <span className="size-1.5 animate-bounce rounded-full bg-mute [animation-delay:240ms]" />
            </p>
          ) : null}
        </div>

        <div role="group" aria-label={t.chips} className="no-scrollbar flex gap-1.5 overflow-x-auto px-4 pt-2 pb-3">
          {quickChips.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => onChip(c.id, c.label)}
              className="shrink-0 rounded-full bg-paper-2 px-3 py-1.5 text-[13px] whitespace-nowrap transition-colors hover:bg-sun/60"
            >
              {c.label}
            </button>
          ))}
        </div>

        <form onSubmit={send} className="flex gap-2 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          <label htmlFor="assistant-input" className="sr-only">
            {t.input}
          </label>
          <input
            ref={inputRef}
            id="assistant-input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={t.ph}
            autoComplete="off"
            className="field h-12 flex-1 rounded-full"
          />
          <button type="submit" className="grid size-12 shrink-0 place-items-center rounded-full bg-ink text-paper transition-[background-color,opacity] hover:bg-accent-deep disabled:opacity-30" disabled={!input.trim() || thinking} aria-label={t.send}>
            <Send className="size-4" />
          </button>
        </form>
      </div>
    </>
  );
}
