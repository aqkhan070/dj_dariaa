type Props = {
  index: string;
  kicker: string;
  lines: React.ReactNode[];
  className?: string;
  id?: string;
};

/** Editorial section heading: numbered kicker + oversized masked lines. */
export function SectionHeading({ index, kicker, lines, className = "", id }: Props) {
  return (
    <div className={className}>
      <p data-reveal className="mb-6 flex items-center gap-4 text-[11px] tracking-[0.35em] text-mute uppercase">
        <span className="text-crimson">{index}</span>
        <span className="h-px w-10 bg-bone/20" aria-hidden />
        {kicker}
      </p>
      <h2 id={id} className="font-display text-[clamp(3.6rem,11vw,10rem)] leading-[0.85] tracking-[0.005em] text-bone">
        {lines.map((l, i) => (
          <span key={i} className="block overflow-hidden pb-[0.03em]">
            <span data-reveal-line data-delay={i * 0.08} className="block">
              {l}
            </span>
          </span>
        ))}
      </h2>
    </div>
  );
}
