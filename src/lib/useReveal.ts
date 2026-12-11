"use client";

import { useEffect, type RefObject } from "react";
import { gsap } from "./gsap";

/**
 * Scroll-triggered reveals inside a section:
 *  [data-reveal]       → fade + rise
 *  [data-reveal-line]  → masked line slide-up (wrap in overflow-hidden)
 *  [data-reveal-img]   → clip-path curtain + inner scale settle
 *  [data-parallax="n"] → subtle scrubbed parallax (n = yPercent travel)
 *  [data-diagonal="d"] → scrubbed diagonal drift; sign = direction (−1 left, 1 right), size = speed
 *  [data-zoom-out]     → starts slightly zoomed in, settles to 1 as it scrolls into view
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
      const mm = gsap.matchMedia();
      mm.add({ wide: "(min-width: 768px)", narrow: "(max-width: 767px)" }, (c) => {
        const reach = c.conditions?.wide ? 1 : 0.45; // gentler sideways travel on phones
        gsap.utils.toArray<HTMLElement>("[data-diagonal]").forEach((node) => {
          const d = Number(node.dataset.diagonal || 1);
          const dir = Math.sign(d) || 1;
          const speed = Math.abs(d);
          gsap.fromTo(
            node,
            { xPercent: -dir * 7 * speed * reach, yPercent: 9 * speed },
            {
              xPercent: dir * 7 * speed * reach,
              yPercent: -9 * speed,
              ease: "none",
              scrollTrigger: { trigger: node, start: "top bottom", end: "bottom top", scrub: true },
            },
          );
        });
      });
      gsap.utils.toArray<HTMLElement>("[data-zoom-out]").forEach((node) => {
        gsap.fromTo(
          node,
          { scale: 1.14, transformOrigin: "50% 0%" },
          { scale: 1, ease: "none", scrollTrigger: { trigger: node, start: "top bottom", end: "top 30%", scrub: true } },
        );
      });
    }, el);
    return () => ctx.revert();
  }, [ref]);
}
