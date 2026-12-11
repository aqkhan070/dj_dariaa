"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import Image from "next/image";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { useIntroDone } from "@/lib/intro";
import { site } from "@/content/site";
import { Smoke } from "./Smoke";
import { CTA } from "../ui/CTA";
import { Visualizer } from "../sound/Visualizer";
import { useSound } from "../sound/SoundProvider";
import { scrollToId } from "../SmoothScroll";

const useIso = typeof window !== "undefined" ? useLayoutEffect : useEffect;

export function Hero() {
  const root = useRef<HTMLElement>(null);
  const ready = useIntroDone();
  const { playing: on, waiting, toggle } = useSound();

  // Hide intro targets before first paint (the preloader covers SSR HTML).
  useIso(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      gsap.set("[data-letter]", { yPercent: 115, rotateX: -70, opacity: 0 });
      gsap.set("[data-fade]", { opacity: 0, y: 24 });
      gsap.set("[data-beams]", { opacity: 0 });
      gsap.set("[data-rule]", { scaleX: 0 });
      gsap.set("[data-ghost]", { opacity: 0, scale: 1.08 });
    }, root);
    return () => ctx.revert();
  }, []);

  // Cinematic entrance once the preloader lifts.
  useEffect(() => {
    if (!ready || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
      tl.to("[data-beams]", { opacity: 1, duration: 2.4, ease: "power2.out" }, 0)
        .to("[data-letter]", { yPercent: 0, rotateX: 0, opacity: 1, duration: 1.7, stagger: 0.085 }, 0.15)
        .fromTo("[data-flash]", { opacity: 0 }, { opacity: 0.35, duration: 0.12, ease: "none", yoyo: true, repeat: 1 }, 0.85)
        .to("[data-ghost]", { opacity: 1, scale: 1, duration: 2.2 }, 0.5)
        .to("[data-rule]", { scaleX: 1, duration: 1.4, ease: "expo.inOut" }, 0.9)
        .to("[data-fade]", { opacity: 1, y: 0, duration: 1.2, stagger: 0.09 }, 1.0);
    }, root);
    return () => ctx.revert();
  }, [ready]);

  // Scroll parallax + cursor spotlight.
  useEffect(() => {
    const el = root.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      const st = { trigger: el, start: "top top", end: "bottom top", scrub: true };
      gsap.to("[data-ghost-wrap]", { yPercent: -18, ease: "none", scrollTrigger: st });
      gsap.to("[data-bg]", { yPercent: 14, ease: "none", scrollTrigger: st });
      gsap.to("[data-fade-out]", { opacity: 0, ease: "none", scrollTrigger: { ...st, end: "55% top" } });

      // The DARYA title travels down the page and lands on the matching word
      // at the top of About, where the two swap without a visible jump.
      const title = el.querySelector<HTMLElement>("[data-title]");
      const anchor = el.querySelector<HTMLElement>("[data-title-anchor]");
      const land = document.querySelector<HTMLElement>("[data-hero-land]");
      if (title && anchor && land) {
        const docTop = (n: HTMLElement) => n.getBoundingClientRect().top + window.scrollY;
        const dist = () => docTop(land) - docTop(anchor);
        const travel = () => Math.max(window.innerHeight * 0.45, dist() - window.innerHeight * 0.28);
        let landed: boolean | null = null;
        const swap = (p: number) => {
          const done = p >= 0.999;
          if (done === landed) return;
          landed = done;
          gsap.set(title, { autoAlpha: done ? 0 : 1 });
          gsap.set(land, { autoAlpha: done ? 1 : 0 });
        };
        const tween = gsap.fromTo(
          title,
          { y: 0 },
          {
            y: () => dist(),
            ease: "sine.inOut",
            scrollTrigger: {
              trigger: el,
              start: "top top",
              end: () => `+=${travel()}`,
              scrub: true,
              invalidateOnRefresh: true,
              onUpdate: (self) => swap(self.progress),
              onRefresh: (self) => swap(self.progress),
            },
          },
        );
        swap(tween.scrollTrigger?.progress ?? 0);
      }
    }, el);

    const spot = el.querySelector<HTMLElement>("[data-spot]");
    let raf = 0;
    const tx = { x: 0.5, y: 0.4 };
    const cur = { x: 0.5, y: 0.4 };
    const loop = () => {
      cur.x += (tx.x - cur.x) * 0.06;
      cur.y += (tx.y - cur.y) * 0.06;
      spot?.style.setProperty("--mx", `${cur.x * 100}%`);
      spot?.style.setProperty("--my", `${cur.y * 100}%`);
      raf = Math.abs(tx.x - cur.x) + Math.abs(tx.y - cur.y) > 0.001 ? requestAnimationFrame(loop) : 0;
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const r = el.getBoundingClientRect();
      tx.x = (e.clientX - r.left) / r.width;
      tx.y = (e.clientY - r.top) / r.height;
      if (!raf) raf = requestAnimationFrame(loop);
    };
    el.addEventListener("pointermove", onMove);
    ScrollTrigger.refresh();
    return () => {
      ctx.revert();
      el.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section
      ref={root}
      id="top"
      aria-label="DJ Darya — introduction"
      className="relative z-20 h-[100svh] min-h-[540px] overflow-x-clip bg-ink"
    >
      {/* ---------- Atmosphere ---------- */}
      <div className="absolute inset-0 overflow-hidden">
      <div data-bg className="absolute inset-0 -top-[8%] h-[116%]">
        {site.hero.image && !site.hero.video && (
          <>
            <Image
              src={site.hero.image}
              alt=""
              fill
              priority
              sizes="100vw"
              className="object-cover object-[50%_35%] opacity-40 grayscale contrast-125"
            />
            {/* Crimson grade over the monochrome still */}
            <div className="absolute inset-0 bg-wine/40 mix-blend-color" />
          </>
        )}
        {site.hero.video && (
          <video
            className="absolute inset-0 h-full w-full object-cover opacity-45 mix-blend-luminosity"
            src={site.hero.video}
            poster={site.hero.image ?? undefined}
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
          />
        )}
        <div data-beams className="absolute inset-0">
          <div className="beam left-[-18%]" style={{ ["--from" as string]: "-26deg", ["--to" as string]: "-6deg" }} />
          <div
            className="beam left-[30%] opacity-70"
            style={{ ["--from" as string]: "10deg", ["--to" as string]: "-12deg", animationDuration: "14s" }}
          />
          <div
            className="beam right-[-20%] hidden md:block"
            style={{ ["--from" as string]: "8deg", ["--to" as string]: "24deg", animationDuration: "9s" }}
          />
        </div>
        <div className="absolute inset-x-0 bottom-0 h-[55%] bg-[radial-gradient(60%_70%_at_50%_100%,rgb(181_18_38/0.42),rgb(112_13_27/0.18)_45%,transparent_75%)]" />
        <Smoke className="absolute inset-0 h-full w-full opacity-80" />
      </div>
      </div>
      <div
        data-spot
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(28vmax_28vmax_at_var(--mx,50%)_var(--my,40%),rgb(181_18_38/0.16),transparent_70%)]"
      />
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_90%_at_50%_45%,transparent_40%,#080808_95%)]" />
      <div data-flash aria-hidden className="pointer-events-none absolute inset-0 bg-crimson opacity-0 mix-blend-overlay" />

      {/* ---------- Content ---------- */}
      <div data-content className="relative z-10 flex h-full flex-col px-5 pt-24 pb-6 md:px-10 md:pt-28 md:pb-8 [@media(max-height:820px)]:pt-20 [@media(max-height:820px)]:pb-5">
        <div data-fade-out className="flex items-start justify-between text-[10px] tracking-[0.32em] text-mute uppercase md:text-[11px]">
          <p data-fade>
            Resident DJ <span className="text-crimson">/</span> {site.events.residency.venue}
          </p>
          <p data-fade className="hidden text-right sm:block">
            25.2048° N
            <br />
            55.2708° E
          </p>
        </div>

        <div data-title-anchor className="relative mt-auto mb-auto [perspective:1200px]">
          {/* Ghost outline layer */}
          <div data-ghost-wrap data-fade-out aria-hidden className="pointer-events-none absolute inset-x-0 -top-[14%] flex justify-center">
            <span
              data-ghost
              className="text-outline font-display text-[56vw] md:text-[clamp(7rem,min(44vw,62svh),44rem)] leading-[0.8] tracking-[-0.01em] select-none"
            >
              {site.name}
            </span>
          </div>

          <h1 data-title className="relative flex justify-center font-display leading-[0.78] tracking-[-0.005em]">
            <span className="sr-only">DJ Darya</span>
            <span aria-hidden className="flex text-[min(48vw,42svh)] md:text-[clamp(6rem,min(37vw,46svh),34rem)]">
              {site.name.split("").map((c, i) => (
                <span key={i} className="inline-block overflow-hidden pb-[0.04em]">
                  <span
                    data-letter
                    className={`inline-block origin-bottom will-change-transform ${i === 1 ? "text-crimson" : "text-bone"}`}
                  >
                    {c}
                  </span>
                </span>
              ))}
            </span>
          </h1>

          <div data-fade-out className="mx-auto mt-4 flex max-w-5xl flex-col items-center gap-7 md:mt-6 [@media(max-height:820px)]:mt-3 [@media(max-height:820px)]:gap-4">
            <div data-rule className="h-px w-full max-w-md origin-center bg-gradient-to-r from-transparent via-crimson to-transparent" />
            <p
              data-fade
              className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[10px] font-medium tracking-[0.22em] whitespace-nowrap text-bone/85 uppercase sm:gap-x-4 sm:text-[11px] sm:tracking-[0.42em] md:text-xs"
            >
              {site.label.map((l, i) => (
                <span key={l} className="flex items-center gap-3 sm:gap-4">
                  {i > 0 && <span className="h-3 w-px bg-crimson" aria-hidden />}
                  {l}
                </span>
              ))}
            </p>
            <div data-fade className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
              <CTA onClick={() => scrollToId("about")} variant="ghost">
                Explore my world
              </CTA>
              <CTA onClick={() => scrollToId("booking")}>Book DJ Darya</CTA>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div data-fade-out>
        <div data-fade className="grid grid-cols-2 items-end gap-4 md:grid-cols-3">
          <button
            type="button"
            onClick={() => scrollToId("about")}
            className="group flex items-center gap-3 justify-self-start text-[10px] tracking-[0.32em] text-mute uppercase hover:text-bone"
          >
            <span className="relative h-10 w-px overflow-hidden bg-bone/15">
              <span className="absolute inset-x-0 top-0 h-1/2 animate-[scrollcue_2.2s_ease-in-out_infinite] bg-crimson motion-reduce:animate-none" />
            </span>
            Scroll
          </button>
          <Visualizer variant="bars" bars={36} idle={0.3} className="hidden h-8 w-full max-w-xs justify-self-center md:block" />
          <div className="flex flex-col items-end gap-2 justify-self-end text-right">
            <p className="hidden text-[10px] tracking-[0.28em] text-mute uppercase sm:block">
              Now featuring — <span className="text-bone/80">{site.music.featured.title}</span>
            </p>
            <button
              type="button"
              onClick={toggle}
              data-sound-toggle
              aria-pressed={on}
              className="flex items-center gap-2 border border-bone/15 px-3 py-2 text-[10px] tracking-[0.3em] text-bone/80 uppercase transition-colors hover:border-crimson hover:text-bone"
            >
              <span className={`size-1.5 rounded-full ${on ? "bg-crimson shadow-[0_0_10px_#b51226]" : waiting ? "animate-ping bg-crimson" : "bg-bone/40"}`} />
              {on ? "Sound on" : waiting ? "Tap anywhere for sound" : "Enter with sound"}
            </button>
          </div>
        </div>
        </div>
      </div>
      <style>{`@keyframes scrollcue{0%{transform:translateY(-100%)}60%,100%{transform:translateY(200%)}}`}</style>
    </section>
  );
}
