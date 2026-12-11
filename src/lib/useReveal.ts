"use client";

import { useEffect, type RefObject } from "react";
import { gsap } from "./gsap";

/**
 * Scroll-triggered reveals inside a section:
 *  [data-reveal]       → fade + rise
 *  [data-reveal-line]  → masked line slide-up (wrap in overflow-hidden)
 *  [data-reveal-img]   → clip-path curtain + inner scale settle
 *  [data-parallax="n"] → subtle scrubbed parallax (n = yPercent travel)
 */
export function useReveal(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>("[data-reveal-line]").forEach((line) => {
        gsap.from(line, {
          yPercent: 110,
          duration: 1.3,
          ease: "expo.out",
          delay: Number(line.dataset.delay ?? 0),
          scrollTrigger: { trigger: line, start: "top 90%" },
        });
      });
      gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((node) => {
        gsap.from(node, {
          y: 40,
          opacity: 0,
          duration: 1.2,
          ease: "expo.out",
          delay: Number(node.dataset.delay ?? 0),
          scrollTrigger: { trigger: node, start: "top 88%" },
        });
      });
      gsap.utils.toArray<HTMLElement>("[data-reveal-img]").forEach((box) => {
        const inner = box.firstElementChild;
        const tl = gsap.timeline({ scrollTrigger: { trigger: box, start: "top 85%" } });
        tl.fromTo(
          box,
          { clipPath: "inset(100% 0% 0% 0%)" },
          { clipPath: "inset(0% 0% 0% 0%)", duration: 1.5, ease: "expo.inOut" },
        );
        if (inner) tl.from(inner, { scale: 1.25, duration: 2, ease: "expo.out" }, 0.2);
      });
      gsap.utils.toArray<HTMLElement>("[data-parallax]").forEach((node) => {
        gsap.fromTo(
          node,
          { yPercent: -Number(node.dataset.parallax || 10) },
          {
            yPercent: Number(node.dataset.parallax || 10),
            ease: "none",
            scrollTrigger: { trigger: node, start: "top bottom", end: "bottom top", scrub: true },
          },
        );
      });
    }, el);
    return () => ctx.revert();
  }, [ref]);
}
