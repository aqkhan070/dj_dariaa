"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { ArrowUpRight, Phone } from "lucide-react";
import { phoneDigits, site, socials } from "@/content/site";
import type { Settings } from "@/lib/cms/types";
import { useReveal } from "@/lib/useReveal";
import { gsap } from "@/lib/gsap";
import { SocialIcon } from "../ui/SocialIcon";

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

/** Two-tone glow per platform: brand colour + a lighter partner for rings and spotlight. */
const glow: Record<string, [string, string]> = {
  instagram: ["#FF0069", "#FCAF45"],
  soundcloud: ["#FF5500", "#FF9A3D"],
  mixcloud: ["#6B4BFF", "#A08CFF"],
  youtube: ["#FF0033", "#FF6B6B"],
  tiktok: ["#FE2C55", "#25F4EE"],
  threads: ["#B9B9C3", "#FFFFFF"],
  whatsapp: ["#25D366", "#8CF5B5"],
  call: ["#B51226", "#FF5A6E"],
};
const orbit = Object.values(glow).slice(0, 7).map(([g]) => g);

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

  // Cursor spotlight: one delegated listener writing CSS vars (no re-renders).
  const onPointerMove = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    const card = (e.target as HTMLElement).closest<HTMLElement>("[data-card]");
    if (!card) return;
    const r = card.getBoundingClientRect();
    card.style.setProperty("--mx", `${e.clientX - r.left}px`);
    card.style.setProperty("--my", `${e.clientY - r.top}px`);
  };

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
        <div onPointerMove={onPointerMove} className="mt-14 grid grid-cols-2 gap-3 md:mt-20 md:gap-5 lg:grid-cols-3 lg:grid-rows-3">
          <div className="col-span-2 grid place-items-center py-8 lg:col-span-1 lg:col-start-2 lg:row-start-2 lg:py-0">
            <div data-hub className="relative grid size-40 place-items-center md:size-48">
              <span aria-hidden className="absolute -inset-4 rounded-full bg-crimson/30 blur-3xl" />
              {/* orbit: dashed track carrying one dot per platform colour */}
              <span aria-hidden className="hub-ring absolute -inset-4 rounded-full border border-dashed border-bone/15 [--r:6rem] md:[--r:7rem]">
                {orbit.map((g, i) => (
                  <span
                    key={i}
                    className="absolute top-1/2 left-1/2 size-2 rounded-full"
                    style={{
                      background: g,
                      boxShadow: `0 0 14px ${g}`,
                      transform: `translate(-50%, -50%) rotate(${(360 / orbit.length) * i}deg) translateY(calc(-1 * var(--r)))`,
                    }}
                  />
                ))}
              </span>
              <span aria-hidden className="hub-pulse absolute inset-0 rounded-full border border-crimson/60" />
              <span aria-hidden className="hub-sweep absolute -inset-1 rounded-full" />
              <span className="relative grid size-full place-items-center rounded-full border border-white/15 bg-[radial-gradient(circle_at_30%_25%,rgb(255_255_255/0.14),rgb(255_255_255/0.03)_60%)] shadow-[inset_0_1px_0_rgb(255_255_255/0.25),0_30px_80px_-20px_rgb(181_18_38/0.7)] backdrop-blur-xl">
                <span className="text-center">
                  <span className="block bg-gradient-to-b from-white to-bone/70 bg-clip-text font-display text-5xl leading-none tracking-[0.04em] text-transparent md:text-6xl">
                    SOCIAL
                  </span>
                  <span className="mt-2 block text-[9px] tracking-[0.4em] text-mute uppercase">{site.handle}</span>
                </span>
              </span>
            </div>
          </div>

          {cards.map((c) => {
            const [g1, g2] = glow[c.id] ?? glow.call;
            return (
              <a
                key={c.id}
                data-card
                href={c.href}
                {...(c.external ? { target: "_blank", rel: "noreferrer" } : {})}
                aria-label={`${c.label} — ${c.action} ${c.handle}`}
                style={{ "--g1": g1, "--g2": g2 } as React.CSSProperties}
                className="group relative isolate flex min-h-44 flex-col justify-between overflow-hidden rounded-3xl border border-white/10 bg-[#0d0d0f]/80 p-4 shadow-[inset_0_1px_0_rgb(255_255_255/0.07)] backdrop-blur-md transition-[translate,border-color,box-shadow] duration-500 ease-(--ease-out-expo) hover:-translate-y-1.5 hover:border-[color-mix(in_srgb,var(--g1)_60%,transparent)] hover:shadow-[0_30px_80px_-30px_var(--g1)] md:min-h-56 md:p-7"
              >
                {/* her photo, fading in from the right */}
                {c.photo && (
                  <span aria-hidden className="absolute inset-y-0 right-0 -z-10 w-[62%] [mask-image:linear-gradient(to_left,#000_20%,transparent)]">
                    <Image
                      src={c.photo}
                      alt=""
                      fill
                      sizes="(min-width:1024px) 20vw, 30vw"
                      className="object-cover opacity-40 grayscale-[35%] transition-[opacity,scale,filter] duration-700 group-hover:scale-105 group-hover:opacity-75 group-hover:grayscale-0"
                    />
                  </span>
                )}
                {/* brand glow, cursor spotlight, top accent line */}
                <span aria-hidden className="absolute -top-20 -left-20 -z-10 size-56 rounded-full bg-[radial-gradient(circle,var(--g1),transparent_65%)] opacity-35 blur-2xl transition-opacity duration-700 group-hover:opacity-70" />
                <span
                  aria-hidden
                  className="absolute inset-0 -z-10 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                  style={{ background: "radial-gradient(240px circle at var(--mx,50%) var(--my,50%), color-mix(in srgb, var(--g2) 24%, transparent), transparent 70%)" }}
                />
                <span aria-hidden className="absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-[var(--g1)] to-transparent opacity-80" />
                {/* oversized logo watermark */}
                <span aria-hidden className="absolute -right-5 -bottom-6 -z-10 -rotate-12 text-white opacity-[0.05] transition-[opacity,rotate,scale] duration-700 group-hover:rotate-0 group-hover:scale-110 group-hover:opacity-[0.12]">
                  {c.id === "call" ? <Phone className="size-32 md:size-44" strokeWidth={1} /> : <SocialIcon id={c.id} className="size-32 md:size-44" />}
                </span>

                <span className="flex items-start justify-between">
                  {/* story-style gradient ring avatar */}
                  <span className="relative">
                    <span className="block rounded-full bg-[conic-gradient(from_200deg,var(--g1),var(--g2),var(--g1))] p-[2px] transition-transform duration-500 group-hover:scale-105">
                      <span className="block rounded-full bg-[#0d0d0f] p-[3px]">
                        <span className="relative grid size-14 place-items-center overflow-hidden rounded-full bg-bone/[0.05] md:size-16">
                          {c.photo ? (
                            <Image src={c.photo} alt="" fill sizes="64px" className="object-cover" />
                          ) : c.id === "call" ? (
                            <Phone className="size-6 text-crimson" strokeWidth={1.5} />
                          ) : (
                            <SocialIcon id={c.id} tone="brand" className="size-7" />
                          )}
                        </span>
                      </span>
                    </span>
                    {c.photo && (
                      <span className="absolute -right-1 -bottom-1 grid size-7 place-items-center rounded-full border-2 border-[#0d0d0f] bg-[#151517] md:size-8">
                        <SocialIcon id={c.id} tone="brand" className="size-3.5 md:size-4" />
                      </span>
                    )}
                  </span>
                  <span className="grid size-10 place-items-center rounded-full border border-white/15 bg-white/[0.04] backdrop-blur transition-[background-color,border-color,rotate] duration-500 group-hover:rotate-45 group-hover:border-transparent group-hover:bg-[var(--g1)]">
                    <ArrowUpRight className="size-4 text-bone" strokeWidth={1.5} />
                  </span>
                </span>

                <span className="mt-6 block min-w-0">
                  <span className="flex items-center gap-2.5">
                    {c.id === "call" ? <Phone className="size-5 text-crimson" strokeWidth={1.75} /> : <SocialIcon id={c.id} tone="brand" className="size-5" />}
                    <span className="font-display text-3xl leading-none tracking-wide text-bone md:text-[2.6rem]">{c.label}</span>
                  </span>
                  <span className="mt-3 flex items-center justify-between gap-2">
                    <span className="truncate text-[11px] tracking-[0.06em] text-bone/60 md:text-xs">{c.handle}</span>
                    <span className="shrink-0 rounded-full border border-[color-mix(in_srgb,var(--g1)_55%,transparent)] px-3 py-1.5 text-[9px] tracking-[0.28em] text-bone uppercase transition-colors duration-500 group-hover:bg-[color-mix(in_srgb,var(--g1)_35%,transparent)] md:text-[10px]">
                      {c.action}
                    </span>
                  </span>
                </span>
              </a>
            );
          })}
        </div>
      </div>
    </section>
  );
}
