import { Reveal } from "./Reveal";

type Props = {
  index: string;
  label: string;
  title: React.ReactNode;
  aside?: React.ReactNode;
  id?: string;
  /** "split": titular a la izquierda y nota escalonada a la derecha. */
  layout?: "split" | "stack";
};

/** Cabecera editorial: conserva la numeración de la v1 (`02 · Servicios`) con un ritmo más suelto. */
export function SectionHead({ index, label, title, aside, id, layout = "split" }: Props) {
  return (
    <Reveal className={`grid gap-6 md:grid-cols-12 md:gap-8 ${layout === "stack" ? "" : "md:items-end"}`}>
      <div className={layout === "stack" ? "md:col-span-8" : "md:col-span-7"}>
        <p className="eyebrow">
          <b className="num">{index}</b> {label}
        </p>
        <h2 id={id} className="mt-5 font-display text-[42px] leading-[1.02] tracking-[-0.01em] text-balance md:text-[60px]">
          {title}
        </h2>
      </div>
      {aside ? (
        <div
          className={`text-[16px] leading-relaxed text-ink-2 md:col-span-4 ${
            layout === "stack" ? "md:col-span-6" : "md:col-start-9 md:pb-3"
          }`}
        >
          {aside}
        </div>
      ) : null}
    </Reveal>
  );
}
