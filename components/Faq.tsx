"use client";

import { useId, useState } from "react";
import { Plus } from "lucide-react";
import { clinic, faqs } from "@/data/clinic";
import { SectionHead } from "./SectionHead";

export function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  const base = useId();

  return (
    <section id="faq" aria-labelledby="faq-title" className="frame border-t border-line">
      <SectionHead
        id="faq-title"
        index="06"
        label="Preguntas"
        title="Respuestas cortas."
        aside={
          <>
            ¿No está tu duda? Llama al <a className="num underline underline-offset-4" href={`tel:${clinic.mainPhone.replace(/\s/g, "")}`}>{clinic.mainPhone}</a> o usa el asistente.
          </>
        }
      />
      <ul>
        {faqs.map((f, i) => {
          const isOpen = open === i;
          const btn = `${base}-b${i}`;
          const panel = `${base}-p${i}`;
          return (
            <li key={f.q} className="border-b border-line last:border-b-0">
              <h3>
                <button
                  id={btn}
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panel}
                  onClick={() => setOpen(isOpen ? null : i)}
                  className="grid w-full grid-cols-[48px_1fr_24px] items-center gap-2 px-5 py-5 text-left md:grid-cols-[calc(25%-8px)_1fr_24px] md:px-6"
                >
                  <span className="label num text-mute">Q.{String(i + 1).padStart(2, "0")}</span>
                  <span className="text-[18px] font-medium md:text-[20px]">{f.q}</span>
                  <Plus className={`size-5 transition-transform duration-200 ease-[var(--ease-out)] ${isOpen ? "rotate-45" : ""}`} aria-hidden />
                </button>
              </h3>
              <div
                id={panel}
                role="region"
                aria-labelledby={btn}
                className={`grid transition-[grid-template-rows] duration-250 ease-[var(--ease-out)] ${isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
              >
                <div className="overflow-hidden" inert={!isOpen}>
                  <div className="px-5 pb-6 pl-[calc(48px+1.75rem)] md:pl-[calc(25%+1rem)]">
                    <p className="max-w-[62ch] text-[16px] leading-relaxed text-ink-2">{f.a}</p>
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
