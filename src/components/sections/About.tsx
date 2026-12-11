"use client";

import { useRef } from "react";
import { site } from "@/content/site";
import { useReveal } from "@/lib/useReveal";
import { SectionHeading } from "../ui/SectionHeading";
import { Media } from "../ui/Media";
import { VinylDeck } from "../ui/VinylDeck";

export function About() {
  const ref = useRef<HTMLElement>(null);
  useReveal(ref);
  const { about } = site;

  return (
    <section ref={ref} id="about" aria-labelledby="about-h" className="relative overflow-hidden bg-ink py-28 md:py-44">
      {/* Big background word */}
      <div aria-hidden data-parallax="12" className="pointer-events-none absolute top-[calc(42svh+14rem)] -right-[6vw] select-none">
        <span className="text-outline font-display text-[34vw] leading-none md:text-[24vw]">DXB</span>
      </div>

      {/* Landing spot for the hero title (same type, same size) — it travels here on scroll. */}
      <div aria-hidden className="relative mb-20 px-5 md:mb-28 md:px-10">
        <p data-hero-land className="flex justify-center font-display leading-[0.78] tracking-[-0.005em] select-none">
          <span className="flex text-[min(48vw,42svh)] md:text-[clamp(6rem,min(37vw,46svh),34rem)]">
            {site.name.split("").map((c, i) => (
              <span key={i} className="inline-block overflow-hidden pb-[0.04em]">
                <span className={`inline-block ${i === 1 ? "text-crimson" : "text-bone"}`}>{c}</span>
              </span>
            ))}
          </span>
        </p>
      </div>

      <div className="relative mx-auto grid max-w-[1440px] grid-cols-12 gap-x-6 gap-y-16 px-5 md:px-10">
        <SectionHeading
          id="about-h"
          index="01"
          kicker="About Darya"
          className="col-span-12 lg:col-span-8"
          lines={[
            "Born & raised",
            <>
              in the <span className="text-crimson">UAE.</span>
            </>,
          ]}
        />

        {/* Portrait — offset, tall */}
        <div className="col-span-12 sm:col-span-8 sm:col-start-3 lg:col-span-5 lg:col-start-1 lg:row-span-2">
          <figure className="relative">
            <div className="relative">
              <div data-reveal-img className="relative aspect-[4/5] overflow-hidden bg-char">
                <div className="absolute inset-0">
                  <Media slot={about.portrait} sizes="(min-width:1024px) 40vw, 90vw" className="saturate-[0.8] contrast-[1.08]" />
                  {/* Dark grade so the studio backdrop sits in the palette */}
                  <div aria-hidden className="absolute inset-0 bg-wine/25 mix-blend-multiply" />
                  <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/10 to-ink/30" />
                </div>
              </div>
              <div aria-hidden className="absolute -bottom-3 -left-3 h-24 w-24 border-b border-l border-crimson/70 md:-bottom-4 md:-left-4" />
            </div>
            <figcaption className="mt-8 flex justify-between text-[10px] tracking-[0.3em] text-mute uppercase">
              <span>{site.fullName}</span>
              <span>Dubai — UAE</span>
            </figcaption>
          </figure>
          <VinylDeck className="mt-10" />
        </div>

        {/* Copy */}
        <div className="col-span-12 lg:col-span-6 lg:col-start-7">
          <p data-reveal className="text-2xl leading-snug font-light text-bone md:text-[2rem] md:leading-[1.25]">
            {about.intro}
          </p>
          <div className="mt-10 grid gap-6 text-[15px] leading-relaxed text-mute md:grid-cols-2">
            {about.body.map((p, i) => (
              <p key={i} data-reveal data-delay={0.1 * (i + 1)}>
                {p}
              </p>
            ))}
          </div>

          <blockquote data-reveal className="mt-12 border-l-2 border-crimson pl-6">
            <p className="font-display text-4xl leading-none text-bone md:text-5xl">“{about.quote}”</p>
            <footer className="mt-3 text-[10px] tracking-[0.3em] text-mute uppercase">— Darya, on Mixcloud</footer>
          </blockquote>

          <dl className="mt-16 border-t border-bone/10">
            {about.facts.map((f, i) => (
              <div
                key={f.k}
                data-reveal
                data-delay={i * 0.05}
                className="group flex items-baseline justify-between border-b border-bone/10 py-4 transition-colors hover:border-crimson/50"
              >
                <dt className="text-[10px] tracking-[0.32em] text-mute uppercase">{f.k}</dt>
                <dd className="font-display text-2xl tracking-wide text-bone transition-colors group-hover:text-crimson md:text-3xl">
                  {f.v}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      {/* Identity marquee */}
      <div aria-hidden className="relative mt-28 overflow-hidden border-y border-bone/10 py-5 md:mt-40">
        <div className="marquee flex w-max gap-10 font-display text-5xl tracking-wide whitespace-nowrap md:text-7xl">
          {Array.from({ length: 2 }).map((_, k) => (
            <div key={k} className="flex gap-10">
              {["Afro House", "Melodic House", "Indie Dance", "Tech House", "Techno Bounce", "Open Format"].map((w, i) => (
                <span key={i} className="flex items-center gap-10">
                  <span className={i % 2 ? "text-outline" : "text-bone"}>{w}</span>
                  <span className="text-crimson">✦</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
