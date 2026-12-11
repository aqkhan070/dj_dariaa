"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "@/lib/gsap";
import { markIntroDone } from "@/lib/intro";

/**
 * Short cinematic count-in: 000 → 100, crimson line, split-curtain exit.
 * ~2s total; skipped entirely under prefers-reduced-motion.
 */
export function Preloader() {
  const root = useRef<HTMLDivElement>(null);
  const count = useRef<HTMLSpanElement>(null);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    const html = document.documentElement;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      // Hidden via CSS (motion-reduce:hidden); just release the page.
      markIntroDone();
      return;
    }
    html.style.overflow = "hidden";
    const n = { v: 0 };
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: { ease: "expo.inOut" },
        onComplete: () => {
          html.style.overflow = "";
          setGone(true);
        },
      });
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
        .fromTo("[data-pl-line]", { scaleX: 0 }, { scaleX: 1, duration: 1.4, ease: "power2.inOut" }, 0.1)
        .to("[data-pl-inner]", { opacity: 0, y: -20, duration: 0.5, ease: "power2.in" }, "+=0.1")
        .add(() => markIntroDone(), "-=0.1")
        .to("[data-pl-top]", { yPercent: -100, duration: 1.1 }, "<")
        .to("[data-pl-bot]", { yPercent: 100, duration: 1.1 }, "<");
    }, root);
    return () => {
      ctx.revert();
      html.style.overflow = "";
    };
  }, []);

  if (gone) return null;

  return (
    <div ref={root} className="fixed inset-0 z-[100] motion-reduce:hidden" aria-hidden>
      <div data-pl-top className="absolute inset-x-0 top-0 h-1/2 bg-ink" />
      <div data-pl-bot className="absolute inset-x-0 bottom-0 h-1/2 bg-ink" />
      <div data-pl-inner className="absolute inset-0 flex flex-col items-center justify-center gap-6">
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
    </div>
  );
}
