"use client";

import Image from "next/image";
import { useCallback, useRef, useState } from "react";
import { ChevronsLeftRight, Info } from "lucide-react";
import { results } from "@/data/clinic";
import { SectionHead } from "./SectionHead";

/**
 * Comparador arrastrable. El corte vive en la variable CSS `--cut` y se
 * actualiza directamente en el DOM durante el arrastre (sin re-render por
 * cada pointermove); React solo recibe el valor final para aria-valuenow.
 */
export function BeforeAfter() {
  const [active, setActive] = useState<(typeof results)[number]["id"]>(results[0].id);
  const [value, setValue] = useState(50);
  const boxRef = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);
  const current = results.find((r) => r.id === active)!;

  const apply = useCallback((pct: number) => {
    const v = Math.min(100, Math.max(0, pct));
    boxRef.current?.style.setProperty("--cut", `${v}%`);
    return v;
  }, []);

  const fromPointer = (clientX: number) => {
    const rect = boxRef.current!.getBoundingClientRect();
    return apply(((clientX - rect.left) / rect.width) * 100);
  };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    dragging.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    fromPointer(e.clientX);
  };
  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragging.current) fromPointer(e.clientX);
  };
  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging.current) return;
    dragging.current = false;
    setValue(Math.round(fromPointer(e.clientX)));
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    const step = e.shiftKey ? 10 : 2;
    let next: number | null = null;
    if (e.key === "ArrowLeft" || e.key === "ArrowDown") next = value - step;
    if (e.key === "ArrowRight" || e.key === "ArrowUp") next = value + step;
    if (e.key === "Home") next = 0;
    if (e.key === "End") next = 100;
    if (next === null) return;
    e.preventDefault();
    setValue(Math.round(apply(next)));
  };

  return (
    <section id="resultados" aria-labelledby="resultados-title" className="frame border-t border-line">
      <SectionHead
        id="resultados-title"
        index="04"
        label="Antes y después"
        title="Arrastra para comparar."
        aside={<>Simulaciones de tratamientos habituales en la clínica. Cada boca es distinta.</>}
      />
      <div className="grid grid-cols-1 lg:grid-cols-12">
        <div className="flex flex-col border-b border-line lg:col-span-4 lg:border-r lg:border-b-0">
          <div role="tablist" aria-label="Casos" className="flex flex-col">
            {results.map((r, i) => (
              <button
                key={r.id}
                role="tab"
                type="button"
                aria-selected={active === r.id}
                onClick={() => {
                  setActive(r.id);
                  setValue(50);
                  apply(50);
                }}
                className="group flex items-start gap-4 border-b border-line px-5 py-5 text-left transition-colors aria-selected:bg-ink aria-selected:text-paper md:px-6"
              >
                <span className="label num pt-1 opacity-60">C.{String(i + 1).padStart(2, "0")}</span>
                <span>
                  <span className="block text-[18px] font-medium">{r.label}</span>
                  <span className="num mt-1 block text-[13px] opacity-70">{r.detail}</span>
                </span>
              </button>
            ))}
          </div>
          <p className="mt-auto flex gap-3 px-5 py-5 text-[13px] leading-relaxed text-mute md:px-6">
            <Info className="mt-0.5 size-4 shrink-0" strokeWidth={1.5} aria-hidden />
            Imagen ilustrativa. Los resultados dependen de cada paciente y requieren una valoración clínica previa. No constituye una promesa de resultado.
          </p>
        </div>

        <div className="p-3 md:p-6 lg:col-span-8">
          <div
            ref={boxRef}
            className="compare relative aspect-[4/3] cursor-ew-resize overflow-hidden bg-paper-2 select-none md:aspect-[16/10]"
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
          >
            <Image
              key={`${current.id}-before`}
              src={current.image}
              alt={`${current.label}: antes del tratamiento`}
              fill
              draggable={false}
              sizes="(min-width: 1024px) 60vw, 100vw"
              className="pointer-events-none object-cover [filter:sepia(0.55)_saturate(0.7)_brightness(0.9)_contrast(0.92)]"
              style={{ objectPosition: current.focus, transform: "scale(1.45)", transformOrigin: current.focus }}
            />
            <div className="after pointer-events-none absolute inset-0">
              <Image
                key={`${current.id}-after`}
                src={current.image}
                alt={`${current.label}: después del tratamiento`}
                fill
                draggable={false}
                sizes="(min-width: 1024px) 60vw, 100vw"
                className="object-cover"
                style={{ objectPosition: current.focus, transform: "scale(1.45)", transformOrigin: current.focus }}
              />
            </div>

            <span className="label pointer-events-none absolute top-3 left-3 bg-paper px-3 py-2">Antes</span>
            <span className="label pointer-events-none absolute top-3 right-3 bg-ink px-3 py-2 text-paper">Después</span>

            <div className="handle pointer-events-none absolute inset-y-0 w-px -translate-x-1/2 bg-paper">
              <div
                role="slider"
                tabIndex={0}
                aria-label="Posición del comparador"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={value}
                aria-valuetext={`Corte al ${value} %`}
                onKeyDown={onKeyDown}
                className="pointer-events-auto absolute top-1/2 left-1/2 grid size-12 -translate-x-1/2 -translate-y-1/2 place-items-center border border-ink bg-paper"
              >
                <ChevronsLeftRight className="size-5" aria-hidden />
              </div>
            </div>
          </div>
          <div className="label num mt-3 flex justify-between text-mute">
            <span>← Antes</span>
            <span>Corte {value} %</span>
            <span>Después →</span>
          </div>
        </div>
      </div>
    </section>
  );
}
