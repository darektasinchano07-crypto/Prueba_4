"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, MessageCircle, Send, X } from "lucide-react";
import { quickChips, replyForChip, replyForText, type AssistantAction, type ChipId } from "@/lib/assistant";

type Msg = { id: number; role: "user" | "assistant"; text: string; actions?: AssistantAction[] };

let seq = 0;
const greeting: Msg = {
  id: seq++,
  role: "assistant",
  text: "Hola. Te ayudo con precios, horarios, sedes y citas. Elige una opción o escribe tu pregunta.",
};

export function Assistant() {
  const [open, setOpen] = useState(false);
  const onBooking = usePathname()?.startsWith("/reservar");
  const [messages, setMessages] = useState<Msg[]>([greeting]);
  const [input, setInput] = useState("");
  const [thinking, setThinking] = useState(false);
  const llm = useRef<"unknown" | "on" | "off">("unknown");
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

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
    push({ role: "assistant", ...replyForChip(id) });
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
          body: JSON.stringify({ messages: history.filter((m) => m.id !== greeting.id).map((m) => ({ role: m.role, content: m.text })) }),
        });
        const data = res.ok ? ((await res.json()) as { enabled?: boolean; text?: string }) : null;
        if (data?.enabled === false) llm.current = "off";
        if (data?.text) {
          llm.current = "on";
          setThinking(false);
          push({ role: "assistant", text: data.text, actions: replyForText(text).actions });
          return;
        }
      } catch {
        /* cae a respuestas locales */
      }
      setThinking(false);
    }
    push({ role: "assistant", ...replyForText(text) });
  };

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls="assistant-panel"
        className={`fixed right-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-50 flex ${open ? "max-sm:hidden" : ""} ${onBooking ? "max-lg:bottom-[calc(4.5rem+env(safe-area-inset-bottom))]" : ""} h-14 items-center gap-3 border border-ink bg-ink pr-5 pl-4 text-[14px] font-medium text-paper shadow-[4px_4px_0_0_var(--color-accent)] transition-transform active:scale-[0.97] md:right-6 md:bottom-6`}
      >
        {open ? <X className="size-5" aria-hidden /> : <MessageCircle className="size-5" aria-hidden />}
        {open ? "Cerrar" : "¿Dudas?"}
      </button>

      <div
        id="assistant-panel"
        role="dialog"
        aria-label="Asistente de la clínica"
        aria-modal="false"
        inert={!open}
        className={`fixed right-0 bottom-0 z-50 flex h-[min(620px,calc(100dvh-5rem))] w-full origin-bottom-right flex-col border border-ink bg-paper transition-[opacity,transform] duration-200 ease-[var(--ease-out)] sm:right-6 sm:bottom-24 sm:w-[380px] ${
          open ? "translate-y-0 scale-100 opacity-100" : "pointer-events-none translate-y-2 scale-[0.97] opacity-0"
        }`}
      >
        <div className="flex items-center justify-between border-b border-line px-4 py-3">
          <div>
            <p className="label text-mute">Asistente</p>
            <p className="text-[15px] font-medium">Recepción online</p>
          </div>
          <button type="button" onClick={() => setOpen(false)} className="grid size-10 place-items-center border border-line" aria-label="Cerrar asistente">
            <X className="size-4" />
          </button>
        </div>

        <p className="border-b border-line bg-paper-2 px-4 py-2 text-[12px] leading-snug text-ink-2">
          Orientación general, no es consejo médico. Ante una urgencia grave llama al 112.
        </p>

        <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto overscroll-contain px-4 py-4" aria-live="polite">
          {messages.map((m) => (
            <div key={m.id} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
              <div className={`max-w-[88%] px-3 py-2 text-[14px] leading-relaxed whitespace-pre-line ${m.role === "user" ? "bg-ink text-paper" : "border border-line bg-card"}`}>
                {m.text}
                {m.actions?.length ? (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {m.actions.map((a) => (
                      <Link
                        key={a.href + a.label}
                        href={a.href}
                        onClick={() => setOpen(false)}
                        className="inline-flex items-center gap-1 border border-ink px-2 py-1 text-[12px] font-medium hover:bg-ink hover:text-paper"
                      >
                        {a.label} <ArrowUpRight className="size-3" aria-hidden />
                      </Link>
                    ))}
                  </div>
                ) : null}
              </div>
            </div>
          ))}
          {thinking ? <p className="label text-mute">Escribiendo…</p> : null}
        </div>

        <div className="flex gap-1.5 overflow-x-auto border-t border-line px-4 py-3 [scrollbar-width:none]">
          {quickChips.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => onChip(c.id, c.label)}
              className="shrink-0 border border-line bg-card px-3 py-1.5 text-[13px] whitespace-nowrap transition-colors hover:border-ink"
            >
              {c.label}
            </button>
          ))}
        </div>

        <form onSubmit={send} className="flex border-t border-line pb-[env(safe-area-inset-bottom)]">
          <label htmlFor="assistant-input" className="sr-only">
            Escribe tu pregunta
          </label>
          <input
            ref={inputRef}
            id="assistant-input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="¿Cuánto cuesta un implante?"
            autoComplete="off"
            className="h-12 flex-1 bg-transparent px-4 text-[16px] outline-none placeholder:text-mute"
          />
          <button type="submit" className="grid w-12 place-items-center border-l border-line disabled:opacity-40" disabled={!input.trim() || thinking} aria-label="Enviar">
            <Send className="size-4" />
          </button>
        </form>
      </div>
    </>
  );
}
