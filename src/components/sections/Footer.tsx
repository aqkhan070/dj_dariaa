"use client";

import { ArrowUp } from "lucide-react";
import { nav, phoneDigits, site, socials } from "@/content/site";
import type { Settings } from "@/lib/cms/types";
import { scrollToId } from "../SmoothScroll";
import { SocialIcon } from "../ui/SocialIcon";

/** Equalizer bars with fixed, varied timings (no randomness → no hydration mismatch). */
const BARS = Array.from({ length: 46 }, (_, i) => ({
  dur: 0.55 + ((i * 37) % 11) / 16,
  delay: -(((i * 0.173) % 1) + ((i * 7) % 3) * 0.21),
  lo: 0.12 + ((i * 13) % 5) / 25,
  hi: 0.62 + ((i * 29) % 7) / 18,
}));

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

      {/* DARYA with a live equalizer playing inside the letterforms.
          White letters × bar layer (multiply) on black, then screened onto the page:
          black drops out, so only the lit letterforms remain. */}
      <div aria-hidden className="pointer-events-none relative mt-16 flex justify-center select-none">
        <div className="relative overflow-hidden bg-black p-[2vw] mix-blend-screen">
          <span className="block font-display text-[34vw] leading-[0.75] text-white">DARYA</span>
          <span className="eq absolute inset-0 flex items-end justify-between gap-[0.35vw] bg-[#2a080e] px-[2vw] mix-blend-multiply">
            {BARS.map((b, i) => (
              <span
                key={i}
                className="eq-bar h-full flex-1 rounded-t-[2px] bg-gradient-to-t from-crimson via-[#ff3b52] to-[#ffd1d6]"
                style={{ animationDuration: `${b.dur}s`, animationDelay: `${b.delay}s`, ["--lo" as string]: b.lo, ["--hi" as string]: b.hi }}
              />
            ))}
          </span>
          <span className="absolute inset-0 p-[2vw] font-display text-[34vw] leading-[0.75] text-transparent [-webkit-text-stroke:1px_rgb(181_18_38/0.85)]">
            DARYA
          </span>
        </div>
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
