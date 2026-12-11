"use client";

import { site } from "@/content/site";
import { useSound } from "../sound/SoundProvider";
import { Visualizer } from "../sound/Visualizer";

/** Turntable card: spinning record + tone arm that drops in when sound is on. */
export function VinylDeck({ className = "" }: { className?: string }) {
  const { playing, toggle } = useSound();
  return (
    <div data-reveal className={`relative overflow-hidden border border-bone/10 bg-char/40 p-5 md:p-6 ${className}`}>
      <div aria-hidden className="pointer-events-none absolute -top-1/2 -left-1/4 size-[120%] bg-[radial-gradient(closest-side,rgb(112_13_27/0.35),transparent)]" />
      <div className="relative flex items-center gap-5 md:gap-7">
        {/* Platter */}
        <button
          type="button"
          onClick={toggle}
          data-sound-toggle
          aria-pressed={playing}
          aria-label={playing ? "Pause the room" : "Play the room"}
          className="group relative size-32 shrink-0 md:size-40"
        >
          <span className="absolute inset-0 rounded-full bg-ink shadow-[0_10px_40px_rgb(0_0_0/0.6)] ring-1 ring-bone/10" />
          <span
            className="vinyl absolute inset-[5%] rounded-full"
            style={{ animationPlayState: playing ? "running" : "paused", animationDuration: playing ? "1.8s" : "6s" }}
          >
            <span className="absolute inset-0 rounded-full bg-[repeating-radial-gradient(circle,#111_0_1px,#1c1c1c_1.5px_3px)]" />
            <span className="absolute inset-0 rounded-full bg-[conic-gradient(from_30deg,transparent_0_12%,rgb(255_255_255/0.09)_16%,transparent_22%_62%,rgb(255_255_255/0.06)_66%,transparent_72%)]" />
            <span className="absolute inset-[32%] flex flex-col items-center justify-center gap-1 rounded-full bg-crimson">
              <span className="font-display text-[10px] leading-none tracking-[0.15em] text-bone md:text-xs">DARYA</span>
              <span className="size-1 rounded-full bg-ink" />
            </span>
          </span>
          {/* Tone arm */}
          <svg
            viewBox="0 0 60 120"
            aria-hidden
            className="absolute -top-2 -right-4 h-[78%] origin-[78%_10%] transition-transform duration-700 ease-(--ease-out-expo)"
            style={{ transform: `rotate(${playing ? 22 : 2}deg)` }}
          >
            <circle cx="47" cy="12" r="8" fill="#1a1a1a" stroke="#999" strokeWidth="1.5" />
            <path d="M47 12 L44 86 L30 104" fill="none" stroke="#d9d9d9" strokeWidth="3" strokeLinecap="round" />
            <rect x="22" y="100" width="14" height="9" rx="2" transform="rotate(35 29 104)" fill="#b51226" />
          </svg>
        </button>

        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-2 text-[10px] tracking-[0.32em] text-mute uppercase">
            <span className={`size-1.5 rounded-full ${playing ? "animate-pulse bg-crimson shadow-[0_0_10px_#b51226]" : "bg-bone/30"}`} />
            {playing ? "Now spinning" : "On the deck"}
          </p>
          <p className="mt-2 font-display text-2xl leading-none text-bone md:text-3xl">{site.music.featured.title}</p>
          <p className="mt-1 text-[10px] tracking-[0.28em] text-crimson uppercase">Afro House · 124 BPM</p>
          <Visualizer variant="bars" bars={28} idle={0.45} className="mt-4 h-10 w-full" />
        </div>
      </div>
    </div>
  );
}
