"use client";

import { useSound } from "./SoundProvider";

/** Accessible sound on/off control with a tiny live equaliser glyph. */
export function SoundToggle({ className = "" }: { className?: string }) {
  const { playing: on, waiting, toggle } = useSound();
  return (
    <button
      type="button"
      onClick={toggle}
      data-sound-toggle
      aria-pressed={on}
      aria-label={on ? "Turn sound off" : waiting ? "Start sound" : "Turn sound on"}
      className={`group inline-flex items-center gap-2.5 text-[11px] tracking-[0.28em] text-bone/80 uppercase transition-colors hover:text-bone ${className}`}
    >
      <span className="flex h-3.5 items-end gap-[2px]" aria-hidden>
        {[0.55, 1, 0.7, 0.9].map((h, i) => (
          <span
            key={i}
            className={`w-[2px] origin-bottom rounded-full transition-colors ${on ? "bg-crimson" : "bg-bone/50"}`}
            style={{
              height: `${h * 100}%`,
              animation: on ? `eq 0.${7 + i}s ease-in-out ${i * 0.12}s infinite alternate` : "none",
              transform: on ? undefined : "scaleY(0.25)",
            }}
          />
        ))}
      </span>
      <span className={waiting ? "animate-pulse" : undefined}>{on ? "Sound On" : waiting ? "Tap for sound" : "Sound Off"}</span>
      <style>{`@keyframes eq{from{transform:scaleY(.25)}to{transform:scaleY(1)}}@media (prefers-reduced-motion:reduce){[aria-pressed] span{animation:none!important}}`}</style>
    </button>
  );
}
