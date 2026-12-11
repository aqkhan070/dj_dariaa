"use client";

import { useRef } from "react";
import { ArrowUpRight, Phone } from "lucide-react";
import { phoneDigits, socials } from "@/content/site";
import type { Settings } from "@/lib/cms/types";
import { useReveal } from "@/lib/useReveal";
import { SocialIcon, brandColor } from "../ui/SocialIcon";

type Tile = { id: string; label: string; handle: string; href: string; action: string };

/** Prominent "Connect" wall — official logos, direct actions. */
export function Connect({ settings }: { settings: Settings }) {
  const ref = useRef<HTMLElement>(null);
  useReveal(ref);
  const wa = phoneDigits(settings.whatsapp);

  const tiles: Tile[] = [
    ...socials.map((s) => ({ id: s.id, label: s.label, handle: s.handle, href: s.href, action: s.action })),
    ...(wa
      ? [{ id: "whatsapp", label: "WhatsApp", handle: settings.whatsapp, href: `https://wa.me/${wa}`, action: "Chat" }]
      : []),
  ];

  return (
    <section ref={ref} id="connect" aria-labelledby="connect-h" className="relative bg-ink py-24 md:py-36">
      <div className="mx-auto max-w-[1440px] px-5 md:px-10">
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

        <ul className="mt-14 grid grid-cols-2 gap-px overflow-hidden border border-bone/10 bg-bone/10 md:mt-20 lg:grid-cols-4">
          {tiles.map((t, i) => (
            <li key={t.id} data-reveal data-delay={i * 0.04} className={i === tiles.length - 1 && tiles.length % 2 ? "col-span-2 lg:col-span-1" : ""}>
              <a
                href={t.href}
                target="_blank"
                rel="noreferrer"
                aria-label={`${t.label} — ${t.action} ${t.handle}`}
                style={{ "--brand": brandColor[t.id] } as React.CSSProperties}
                className="group relative flex h-full min-h-40 flex-col justify-between overflow-hidden bg-ink p-5 md:min-h-56 md:p-8"
              >
                <span
                  aria-hidden
                  className="absolute inset-0 opacity-0 transition-opacity duration-700 group-hover:opacity-100"
                  style={{ background: "radial-gradient(120% 90% at 0% 0%, color-mix(in srgb, var(--brand) 22%, transparent), transparent 70%)" }}
                />
                <span className="relative flex items-start justify-between">
                  <span className="grid size-14 place-items-center rounded-2xl bg-bone/[0.04] ring-1 ring-bone/10 transition-transform duration-500 group-hover:scale-110 md:size-16">
                    <SocialIcon id={t.id} tone="brand" className="size-7 md:size-8" />
                  </span>
                  <ArrowUpRight className="size-5 text-bone/40 transition-transform duration-500 group-hover:rotate-45 group-hover:text-bone" strokeWidth={1.25} />
                </span>
                <span className="relative mt-6 block">
                  <span className="block font-display text-3xl leading-none tracking-wide text-bone md:text-4xl">{t.label}</span>
                  <span className="mt-2 flex items-center justify-between gap-2 text-[10px] tracking-[0.25em] uppercase">
                    <span className="truncate text-mute">{t.handle}</span>
                    <span className="shrink-0 text-bone/70 transition-colors group-hover:text-[var(--brand)]">{t.action}</span>
                  </span>
                </span>
              </a>
            </li>
          ))}
          {tiles.length % 4 !== 0 && (
            <li aria-hidden className="hidden items-end bg-ink p-8 lg:flex" style={{ gridColumn: `span ${4 - (tiles.length % 4)}` }}>
              <span className="font-display text-7xl leading-none text-outline-red">DXB.</span>
            </li>
          )}
        </ul>
      </div>
    </section>
  );
}
