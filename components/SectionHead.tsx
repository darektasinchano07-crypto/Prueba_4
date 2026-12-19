type Props = {
  index: string;
  label: string;
  title: React.ReactNode;
  aside?: React.ReactNode;
  id?: string;
};

/** Cabecera editorial común: `02 / SERVICIOS` + titular + nota lateral. */
export function SectionHead({ index, label, title, aside, id }: Props) {
  return (
    <div className="grid grid-cols-1 border-b border-line md:grid-cols-12">
      <div className="flex items-start gap-3 border-b border-line px-5 py-4 md:col-span-3 md:border-b-0 md:border-r md:px-6 md:py-6">
        <span className="label num text-ink">{index}</span>
        <span className="label text-mute">/</span>
        <span className="label text-ink">{label}</span>
      </div>
      <div className="px-5 py-6 md:col-span-6 md:px-8 md:py-8">
        <h2 id={id} className="font-display text-[40px] leading-[0.98] tracking-[-0.01em] text-balance md:text-[56px]">
          {title}
        </h2>
      </div>
      {aside ? (
        <div className="px-5 pb-6 text-[15px] leading-relaxed text-ink-2 md:col-span-3 md:border-l md:border-line md:px-6 md:py-8">
          {aside}
        </div>
      ) : null}
    </div>
  );
}
