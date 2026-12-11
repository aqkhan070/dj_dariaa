"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { gsap } from "@/lib/gsap";
import { markIntroDone } from "@/lib/intro";
import { useSound } from "./sound/SoundProvider";

/**
 * Cinematic count-in (000 → 100) that ends on an ENTER gate.
 * Browsers only allow audio after a user gesture, so the ENTER click is what
 * starts the music — the site opens with sound already playing. If the
 * browser already allows autoplay, the gate is skipped automatically.
 */
export function Preloader() {
  const root = useRef<HTMLDivElement>(null);
  const count = useRef<HTMLSpanElement>(null);
  const [gone, setGone] = useState(false);
  const [gate, setGate] = useState(false);
  const exiting = useRef(false);
  const { playing, start, stop } = useSound();
  const playingRef = useRef(playing);
  useEffect(() => {
    playingRef.current = playing;
  }, [playing]);

  const exit = useCallback(() => {
    if (exiting.current) return;
    exiting.current = true;
    const html = document.documentElement;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    gsap
      .timeline({
        defaults: { ease: "expo.inOut" },
        onComplete: () => {
          html.style.overflow = "";
          setGone(true);
        },
      })
      .to(root.current!.querySelectorAll("[data-pl-inner], [data-pl-gate]"), {
        opacity: 0,
        y: -20,
        duration: reduce ? 0.01 : 0.5,
        ease: "power2.in",
      })
      .add(() => markIntroDone(), "-=0.1")
      .to(root.current!.querySelector("[data-pl-top]"), { yPercent: -100, duration: reduce ? 0.01 : 1.1 }, "<")
      .to(root.current!.querySelector("[data-pl-bot]"), { yPercent: 100, duration: reduce ? 0.01 : 1.1 }, "<");
  }, []);

  useEffect(() => {
    const html = document.documentElement;
    html.style.overflow = "hidden";
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const n = { v: 0 };
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: () => {
          // Autoplay already allowed → go straight in with sound.
          if (playingRef.current) exit();
          else setGate(true);
        },
      });
      if (reduce) {
        if (count.current) count.current.textContent = "100";
        tl.set({}, {}, 0.2);
        return;
      }
      tl.from("[data-pl-word] > span", { yPercent: 110, duration: 0.9, stagger: 0.05, ease: "expo.out" })
        .to(
          n,
          {
            v: 100,
            duration: 1.4,
            ease: "power2.inOut",
            onUpdate: () => {
              if (count.current) count.current.textContent = String(Math.round(n.v)).padStart(3, "0");
            },
          },
          0.1,
        )
        .fromTo("[data-pl-line]", { scaleX: 0 }, { scaleX: 1, duration: 1.4, ease: "power2.inOut" }, 0.1);
    }, root);
    return () => {
      ctx.revert();
      html.style.overflow = "";
    };
  }, [exit]);

  // If sound starts while the gate is showing (any click/tap/key), enter.
  useEffect(() => {
    if (gate && playing) exit();
  }, [gate, playing, exit]);

  // Reveal the gate.
  useEffect(() => {
    if (!gate || !root.current) return;
    const ctx = gsap.context(() => {
      gsap.to("[data-pl-inner]", { opacity: 0, scale: 0.92, duration: 0.6, ease: "expo.out" });
      gsap.fromTo("[data-pl-gate] > *", { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 1, stagger: 0.08, ease: "expo.out" });
    }, root);
    root.current.querySelector<HTMLButtonElement>("[data-pl-enter]")?.focus({ preventScroll: true });
    return () => ctx.revert();
  }, [gate]);

  if (gone) return null;

  return (
    <div ref={root} className="fixed inset-0 z-[100]" role={gate ? "dialog" : undefined} aria-label={gate ? "Enter site" : undefined}>
      <div data-pl-top className="absolute inset-x-0 top-0 h-1/2 bg-ink" />
      <div data-pl-bot className="absolute inset-x-0 bottom-0 h-1/2 bg-ink" />
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(50%_40%_at_50%_100%,rgb(181_18_38/0.25),transparent_70%)]" />

      <div data-pl-inner aria-hidden className="absolute inset-0 flex flex-col items-center justify-center gap-6">
        <div data-pl-word className="flex overflow-hidden font-display text-[13px] tracking-[0.6em] text-mute">
          {"DARIA — DUBAI".split("").map((c, i) => (
            <span key={i} className="inline-block whitespace-pre">
              {c}
            </span>
          ))}
        </div>
        <span ref={count} className="font-display text-7xl leading-none tabular-nums text-bone md:text-8xl">
          000
        </span>
        <div className="h-px w-48 bg-bone/10">
          <div data-pl-line className="h-full origin-left bg-crimson" />
        </div>
      </div>

      {gate && (
        <div data-pl-gate className="absolute inset-0 flex flex-col items-center justify-center gap-8 px-6 text-center">
          <p className="font-display text-[clamp(4.5rem,18vw,11rem)] leading-[0.8] text-bone">
            D<span className="text-crimson">A</span>RIA
          </p>
          <button
            type="button"
            data-pl-enter
            data-sound-toggle
            onClick={() => {
              start();
              exit();
            }}
            className="group relative flex items-center gap-4 overflow-hidden bg-crimson px-10 py-5 text-xs font-medium tracking-[0.4em] text-bone uppercase shadow-[0_0_60px_-10px_rgb(181_18_38/0.8)]"
          >
            <span aria-hidden className="absolute inset-0 origin-left scale-x-0 bg-wine transition-transform duration-700 ease-(--ease-out-expo) group-hover:scale-x-100" />
            <span aria-hidden className="relative flex h-4 items-end gap-[3px]">
              {[0.5, 1, 0.7, 0.9].map((h, i) => (
                <span
                  key={i}
                  className="w-[2px] origin-bottom rounded-full bg-bone motion-safe:animate-[eq_0.8s_ease-in-out_infinite_alternate]"
                  style={{ height: `${h * 100}%`, animationDelay: `${i * 0.12}s` }}
                />
              ))}
            </span>
            <span className="relative">Enter</span>
          </button>
          <p className="text-[10px] tracking-[0.35em] text-mute uppercase">Best experienced with sound</p>
          <button
            type="button"
            data-sound-stop
            onClick={() => {
              stop();
              exit();
            }}
            className="text-[10px] tracking-[0.3em] text-mute/70 uppercase underline-offset-4 hover:text-bone hover:underline"
          >
            Enter without sound
          </button>
          <style>{`@keyframes eq{from{transform:scaleY(.3)}to{transform:scaleY(1)}}`}</style>
        </div>
      )}
    </div>
  );
}
