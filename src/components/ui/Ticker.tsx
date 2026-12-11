const words = ["Now booking", "Clubs", "Luxury venues", "Private events", "Festivals", "Dubai", "Worldwide", "Open format"];

/** Angled, double-row ticker strip — club-flyer energy between sections. */
export function Ticker() {
  const row = (outline: boolean) =>
    Array.from({ length: 2 }).map((_, k) => (
      <div key={k} className="flex shrink-0 gap-8 pr-8">
        {words.map((w) => (
          <span key={w} className="flex items-center gap-8">
            <span className={outline ? "text-outline" : ""}>{w}</span>
            <span className="text-crimson">✦</span>
          </span>
        ))}
      </div>
    ));
  return (
    <div aria-hidden className="relative overflow-hidden bg-ink py-10 md:py-16">
      <div className="-mx-4 -rotate-2 border-y border-crimson/40 bg-crimson py-3 md:py-4">
        <div className="marquee flex w-max font-display text-3xl tracking-wide whitespace-nowrap text-bone md:text-5xl">{row(false)}</div>
      </div>
      <div className="-mx-4 mt-3 rotate-1 border-y border-bone/10 bg-char py-3 md:py-4">
        <div className="marquee-rev flex w-max font-display text-3xl tracking-wide whitespace-nowrap text-bone md:text-5xl">{row(true)}</div>
      </div>
    </div>
  );
}
