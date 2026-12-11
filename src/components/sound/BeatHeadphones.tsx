"use client";

import { useEffect, useRef } from "react";
import { useSound } from "./SoundProvider";

/**
 * Floating DJ headphones that bounce with the beat (real audio level while
 * sound plays, a gentle idle groove otherwise). Tap to toggle the sound.
 */
export function BeatHeadphones() {
  const { playing, waiting, toggle, getAnalyser } = useSound();
  const ref = useRef<HTMLButtonElement>(null);
  const analyser = useRef(getAnalyser);
  useEffect(() => {
    analyser.current = getAnalyser;
  }, [getAnalyser]);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    let level = 0;
    let data: Uint8Array<ArrayBuffer> | null = null;
    const loop = (now: number) => {
      const a = analyser.current();
      let target: number;
      if (a) {
        if (!data || data.length !== a.frequencyBinCount) data = new Uint8Array(a.frequencyBinCount);
        a.getByteFrequencyData(data);
        // Low end = kick + bass.
        let sum = 0;
        for (let i = 0; i < 8; i++) sum += data[i];
        target = Math.min(1, sum / (8 * 255) * 1.25);
      } else {
        // 124 BPM idle groove.
        const beat = (now / 1000) * (124 / 60);
        target = Math.pow(1 - (beat % 1), 6) * 0.35;
      }
      level += (target - level) * (target > level ? 0.55 : 0.12);
      el.style.setProperty("--beat", level.toFixed(3));
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <button
      ref={ref}
      type="button"
      onClick={toggle}
      data-sound-toggle
      aria-pressed={playing}
      aria-label={playing ? "Sound on — tap to mute" : "Tap for sound"}
      title={playing ? "Sound on" : waiting ? "Tap anywhere for sound" : "Sound off"}
      className="hp group fixed bottom-4 left-4 z-40 grid size-14 place-items-center rounded-full border border-bone/10 bg-ink/70 backdrop-blur-md transition-colors hover:border-crimson md:bottom-6 md:left-6 md:size-16"
      style={{ ["--beat" as string]: 0 }}
    >
      {/* pulse ring */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 rounded-full border border-crimson"
        style={{ transform: "scale(calc(1 + var(--beat) * 0.35))", opacity: "calc(var(--beat) * 1.4)" }}
      />
      <svg
        viewBox="0 0 64 64"
        aria-hidden
        className="relative size-9 md:size-10"
        style={{ transform: "translateY(calc(var(--beat) * -3px)) scale(calc(1 + var(--beat) * 0.12))" }}
      >
        {/* sound waves */}
        <g fill="none" stroke="#b51226" strokeWidth="2.2" strokeLinecap="round" className={playing ? "hp-waves" : "hp-waves hp-waves--idle"}>
          <path d="M6 30c-2 4-2 8 0 12" />
          <path d="M1.5 27c-3 6-3 12 0 18" />
          <path d="M58 30c2 4 2 8 0 12" />
          <path d="M62.5 27c3 6 3 12 0 18" />
        </g>
        {/* headband */}
        <path d="M12 38V31a20 20 0 0 1 40 0v7" fill="none" stroke="#f5f5f5" strokeWidth="3.4" strokeLinecap="round" />
        <path d="M17 24a17 17 0 0 1 30 0" fill="none" stroke="#b51226" strokeWidth="1.6" strokeLinecap="round" opacity=".9" />
        {/* cups */}
        <rect x="9" y="34" width="11" height="17" rx="4.5" fill="#1a1a1a" stroke="#f5f5f5" strokeWidth="2.4" />
        <rect x="44" y="34" width="11" height="17" rx="4.5" fill="#1a1a1a" stroke="#f5f5f5" strokeWidth="2.4" />
        <rect x="12.5" y="38" width="4" height="9" rx="2" fill="#b51226" />
        <rect x="47.5" y="38" width="4" height="9" rx="2" fill="#b51226" />
      </svg>
      {!playing && (
        <span aria-hidden className="absolute top-1 right-1 size-2 rounded-full bg-bone/40 group-hover:bg-crimson" />
      )}
    </button>
  );
}
