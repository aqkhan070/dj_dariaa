"use client";

import { ArrowUp } from "lucide-react";
import { nav, phoneDigits, site, socials } from "@/content/site";
import type { Settings } from "@/lib/cms/types";
import { scrollToId } from "../SmoothScroll";
import { SocialIcon } from "../ui/SocialIcon";
import { Visualizer } from "../sound/Visualizer";

export function Footer({ settings }: { settings: Settings }) {
  const wa = phoneDigits(settings.whatsapp);
  return (
    <footer className="relative overflow-hidden border-t border-bone/10 bg-ink pt-20 pb-24 md:pb-28">
      <div className="mx-auto max-w-[1440px] px-5 md:px-10">
        <div className="grid grid-cols-12 gap-y-12">
          <div className="col-span-12 md:col-span-5">
            <p className="text-[10px] tracking-[0.35em] text-mute uppercase">Bookings & inquiries</p>
            <button
              type="button"
              onClick={() => scrollToId("booking")}
              className="group mt-4 text-left font-display text-5xl leading-none text-bone md:text-6xl"
            >
              Let’s make <span className="text-crimson transition-colors group-hover:text-bone">noise.</span>
            </button>
          </div>
          <nav aria-label="Footer" className="col-span-6 md:col-span-3 md:col-start-7">
            <ul className="space-y-3">
              {nav.map((n) => (
                <li key={n.id}>
                  <button
                    type="button"
                    onClick={() => scrollToId(n.id)}
                    className="text-[11px] tracking-[0.3em] text-mute uppercase transition-colors hover:text-bone"
                  >
                    {n.label}
                  </button>
                </li>
              ))}
            </ul>
          </nav>
          <div className="col-span-6 space-y-3 md:col-span-3">
            {socials.map((so) => (
              <a
                key={so.id}
                href={so.href}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-3 text-[11px] tracking-[0.3em] text-bone/80 uppercase hover:text-crimson"
              >
                <SocialIcon id={so.id} tone="brand" className="size-5" /> {so.label}
              </a>
            ))}
            {wa && (
              <a href={`https://wa.me/${wa}`} target="_blank" rel="noreferrer" className="flex items-center gap-3 text-[11px] tracking-[0.3em] text-bone/80 uppercase hover:text-crimson">
                <SocialIcon id="whatsapp" tone="brand" className="size-5" /> WhatsApp
              </a>
            )}
            {settings.bookingEmail && (
              <a href={`mailto:${settings.bookingEmail}`} className="block text-[11px] tracking-[0.2em] text-bone/80 hover:text-crimson">
                {settings.bookingEmail}
              </a>
            )}
          </div>
        </div>
      </div>

      <div aria-hidden className="pointer-events-none relative mt-16 flex justify-center select-none">
        <Visualizer bars={72} idle={0.75} mirror className="absolute inset-x-[4%] top-[8%] bottom-[8%] h-[84%] w-[92%] opacity-45" />
        <div className="absolute inset-0 bg-[radial-gradient(60%_60%_at_50%_50%,transparent_30%,#080808_95%)]" />
        <span className="relative font-display text-[34vw] leading-[0.75] text-transparent [-webkit-text-stroke:1px_rgb(181_18_38/0.7)]">
          DARYA
        </span>
      </div>

      <div className="mx-auto mt-6 flex max-w-[1440px] items-center justify-between px-5 text-[10px] tracking-[0.3em] text-mute uppercase md:px-10">
        <span>© {site.fullName}</span>
        <span className="hidden sm:inline">Dubai · UAE</span>
        <button type="button" onClick={() => scrollToId("top")} className="flex items-center gap-2 hover:text-bone" aria-label="Back to top">
          Top <ArrowUp className="size-3.5" strokeWidth={1.5} />
        </button>
      </div>
    </footer>
  );
}
