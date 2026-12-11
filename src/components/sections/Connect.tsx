"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { ArrowUpRight, Phone } from "lucide-react";
import { phoneDigits, site, socials } from "@/content/site";
import type { Settings } from "@/lib/cms/types";
import { useReveal } from "@/lib/useReveal";
import { gsap } from "@/lib/gsap";
import { SocialIcon, brandColor } from "../ui/SocialIcon";

type Card = { id: string; label: string; handle: string; href: string; action: string; photo?: string; external?: boolean };

/** Her own photos, one per platform (no stock or placeholder imagery). */
const photos: Record<string, string> = {
  instagram: "/media/daria-portrait.jpg",
  soundcloud: site.music.featured.artwork,
  mixcloud: site.music.mixes[0]?.cover ?? "/media/daria-live.jpg",
  youtube: site.events.youtube.thumb,
  tiktok: "/media/darya-closeup.jpg",
  threads: "/media/daria-djanemag.jpg",
};

/** "Follow the frequency" — a central SOCIAL hub that every platform bursts out of. */
export function Connect({ settings }: { settings: Settings }) {
  const ref = useRef<HTMLElement>(null);
  useReveal(ref);
  const wa = phoneDigits(settings.whatsapp);

  const cards: Card[] = [
    ...socials.map((s) => ({ id: s.id, label: s.label, handle: s.handle, href: s.href, action: s.action, photo: photos[s.id], external: true })),
    ...(wa
      ? [
          { id: "whatsapp", label: "WhatsApp", handle: settings.whatsapp, href: `https://wa.me/${wa}`, action: "Chat", external: true },
          { id: "call", label: "Call", handle: settings.whatsapp, href: `tel:+${wa}`, action: "Ring" },
        ]
      : []),
  ];

  // Cards start stacked inside the hub, then spread out to their places.
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const hub = el.querySelector<HTMLElement>("[data-hub]");
    const items = gsap.utils.toArray<HTMLElement>("[data-card]", el);
    if (!hub || !items.length) return;
    // Layout positions (offset*), which ignore transforms — stable while cards are mid-flight.
    const centre = (n: HTMLElement) => ({ x: n.offsetLeft + n.offsetWidth / 2, y: n.offsetTop + n.offsetHeight / 2 });
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ scrollTrigger: { trigger: hub, start: "top 78%", once: true } });
      tl.from(hub, { scale: 0.6, autoAlpha: 0, duration: 0.6, ease: "back.out(1.6)" }).fromTo(
        items,
        {
          x: (_i: number, n: HTMLElement) => centre(hub).x - centre(n).x,
          y: (_i: number, n: HTMLElement) => centre(hub).y - centre(n).y,
          scale: 0.35,
          autoAlpha: 0,
        },
        { x: 0, y: 0, scale: 1, autoAlpha: 1, duration: 0.75, ease: "expo.out", stagger: 0.05, clearProps: "transform" },
        0.25,
      );
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={ref} id="connect" aria-labelledby="connect-h" className="relative overflow-x-clip bg-ink py-24 md:py-36">
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(45%_40%_at_50%_58%,rgb(112_13_27/0.35),transparent_70%)]" />
      <div className="relative mx-auto max-w-[1440px] px-5 md:px-10">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <div>
            <p data-reveal className="mb-5 flex items-center gap-4 text-[11px] tracking-[0.35em] text-mute uppercase">
              <span className="text-crimson">—</span>
              <span className="h-px w-10 bg-bone/20" aria-hidden />
              Connect
            </p>
            <h2 id="connect-h" className="font-display text-[clamp(3.2rem,8vw,7rem)] leading-[0.88] text-bone">
              <span className="block overflow-hidden"><span data-reveal-line className="block">Follow the</span></span>
              <span className="block overflow-hidden">
                <span data-reveal-line data-delay={0.08} className="block text-crimson">frequency.</span>
              </span>
            </h2>
          </div>
          {wa && (
            <div data-reveal className="flex flex-wrap gap-3">
              <a
                href={`https://wa.me/${wa}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-3 rounded-full bg-[#25D366] px-6 py-3.5 text-[11px] font-medium tracking-[0.25em] text-ink uppercase transition-transform hover:scale-[1.03]"
              >
                <SocialIcon id="whatsapp" className="size-5" /> WhatsApp
              </a>
              <a
                href={`tel:+${wa}`}
                className="inline-flex items-center gap-3 rounded-full border border-bone/25 px-6 py-3.5 text-[11px] tracking-[0.25em] text-bone uppercase transition-colors hover:border-crimson hover:bg-crimson"
              >
                <Phone className="size-4" strokeWidth={1.75} /> Call
              </a>
            </div>
          )}
        </div>

        {/* Hub + cards. Desktop: hub in the middle of a 3×3 grid; smaller screens: hub on top. */}
        <div className="mt-14 grid grid-cols-2 gap-3 md:mt-20 md:gap-5 lg:grid-cols-3 lg:grid-rows-3">
          <div className="col-span-2 grid place-items-center py-6 lg:col-span-1 lg:col-start-2 lg:row-start-2 lg:py-0">
            <div data-hub className="relative grid size-40 place-items-center md:size-48">
              <span aria-hidden className="absolute inset-0 rounded-full bg-crimson/25 blur-2xl" />
              <span aria-hidden className="hub-ring absolute -inset-3 rounded-full border border-dashed border-bone/15" />
              <span aria-hidden className="hub-pulse absolute inset-0 rounded-full border border-crimson/60" />
              <span className="relative grid size-full place-items-center rounded-full border border-white/15 bg-white/[0.05] shadow-[inset_0_1px_0_rgb(255_255_255/0.2),0_30px_80px_-20px_rgb(181_18_38/0.6)] backdrop-blur-xl">
                <span className="text-center">
                  <span className="block font-display text-5xl leading-none tracking-[0.04em] text-bone md:text-6xl">SOCIAL</span>
                  <span className="mt-2 block text-[9px] tracking-[0.4em] text-mute uppercase">{site.handle}</span>
                </span>
              </span>
            </div>
          </div>

          {cards.map((c) => (
            <a
              key={c.id}
              data-card
              href={c.href}
              {...(c.external ? { target: "_blank", rel: "noreferrer" } : {})}
              aria-label={`${c.label} — ${c.action} ${c.handle}`}
              style={{ "--brand": brandColor[c.id] ?? "#b51226" } as React.CSSProperties}
              className="group relative flex min-h-36 flex-col justify-between overflow-hidden rounded-3xl border border-white/10 bg-white/[0.035] p-4 shadow-[inset_0_1px_0_rgb(255_255_255/0.08)] backdrop-blur-md transition-[translate,border-color,background-color] duration-500 ease-(--ease-out-expo) hover:-translate-y-1 hover:border-[color-mix(in_srgb,var(--brand)_55%,transparent)] hover:bg-white/[0.06] md:min-h-44 md:p-6"
            >
              <span
                aria-hidden
                className="absolute inset-0 opacity-0 transition-opacity duration-700 group-hover:opacity-100"
                style={{ background: "radial-gradient(120% 90% at 0% 0%, color-mix(in srgb, var(--brand) 24%, transparent), transparent 70%)" }}
              />
              <span className="relative flex items-start justify-between">
                <span className="relative">
                  <span className="relative block size-14 overflow-hidden rounded-2xl bg-bone/[0.05] ring-1 ring-white/10 md:size-16">
                    {c.photo ? (
                      <Image src={c.photo} alt="" fill sizes="64px" className="object-cover transition-transform duration-700 group-hover:scale-110" />
                    ) : (
                      <span className="grid size-full place-items-center">
                        {c.id === "call" ? <Phone className="size-6 text-crimson" strokeWidth={1.5} /> : <SocialIcon id={c.id} tone="brand" className="size-7" />}
                      </span>
                    )}
                  </span>
                  {c.photo && (
                    <span className="absolute -right-2 -bottom-2 grid size-7 place-items-center rounded-full border border-white/15 bg-ink/80 backdrop-blur md:size-8">
                      <SocialIcon id={c.id} tone="brand" className="size-3.5 md:size-4" />
                    </span>
                  )}
                </span>
                <ArrowUpRight className="size-5 text-bone/40 transition-transform duration-500 group-hover:rotate-45 group-hover:text-bone" strokeWidth={1.25} />
              </span>
              <span className="relative mt-5 block min-w-0">
                <span className="flex items-center gap-2">
                  {c.id === "call" ? <Phone className="size-4 text-crimson" strokeWidth={1.75} /> : <SocialIcon id={c.id} tone="brand" className="size-4" />}
                  <span className="font-display text-2xl leading-none tracking-wide text-bone md:text-3xl">{c.label}</span>
                </span>
                <span className="mt-2 flex items-center justify-between gap-2 text-[10px] tracking-[0.22em] uppercase">
                  <span className="truncate text-mute normal-case tracking-[0.08em]">{c.handle}</span>
                  <span className="shrink-0 text-bone/70 transition-colors group-hover:text-[var(--brand)]">{c.action}</span>
                </span>
              </span>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
