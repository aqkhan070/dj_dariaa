"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Play, Pause, ArrowUpRight, Headphones } from "lucide-react";
import { site } from "@/content/site";
import { useReveal } from "@/lib/useReveal";
import { SectionHeading } from "../ui/SectionHeading";
import { Visualizer } from "../sound/Visualizer";
import { useSound } from "../sound/SoundProvider";
import { InstagramIcon } from "../ui/InstagramIcon";

export function Music() {
  const ref = useRef<HTMLElement>(null);
  useReveal(ref);
  const { on, toggle, stop, blip } = useSound();
  const [player, setPlayer] = useState(false);
  const { featured, genres } = site.music;

  const embed = `https://w.soundcloud.com/player/?url=${encodeURIComponent(
    featured.url,
  )}&color=%23b51226&auto_play=true&hide_related=true&show_comments=false&show_user=true&show_reposts=false&show_teaser=false&visual=false`;

  const loadPlayer = () => {
    stop(); // never layer the ambient bed over the real mix
    blip(990);
    setPlayer(true);
  };

  return (
    <section ref={ref} id="music" aria-labelledby="music-h" className="relative overflow-hidden bg-char/40 py-28 md:py-44">
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_50%_at_85%_20%,rgb(112_13_27/0.35),transparent_70%)]" />

      <div className="relative mx-auto max-w-[1440px] px-5 md:px-10">
        <div className="grid grid-cols-12 items-end gap-x-6 gap-y-10">
          <SectionHeading
            id="music-h"
            index="02"
            kicker="Music & Mixes"
            className="col-span-12 lg:col-span-7"
            lines={["The sound", <span key="b" className="text-outline-red">after dark.</span>]}
          />
          <div className="col-span-12 lg:col-span-4 lg:col-start-9">
            <p data-reveal className="text-[15px] leading-relaxed text-mute">
              Techno in the blood, open format in practice. Start with the featured mix below, or turn on the
              ambient intro and watch the room breathe.
            </p>
            <ul data-reveal className="mt-8 flex flex-wrap gap-2">
              {genres.map((g) => (
                <li key={g} className="border border-bone/15 px-4 py-2 text-[10px] tracking-[0.3em] text-bone/85 uppercase">
                  {g}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Featured mix */}
        <div data-reveal className="mt-20 grid grid-cols-12 gap-6 border-t border-bone/10 pt-10 md:mt-28">
          <div className="col-span-12 flex items-center gap-6 md:col-span-5">
            <div
              aria-hidden
              className={`relative aspect-square w-28 shrink-0 rounded-full bg-[conic-gradient(from_0deg,#111,#1f1f1f,#0d0d0d,#1f1f1f,#111)] shadow-[0_0_60px_-10px_rgb(181_18_38/0.5)] md:w-40 ${
                player || on ? "animate-[spin_4s_linear_infinite] motion-reduce:animate-none" : ""
              }`}
            >
              <div className="absolute inset-[6%] rounded-full bg-[repeating-radial-gradient(circle,transparent_0_3px,rgb(255_255_255/0.035)_3px_4px)]" />
              <div className="absolute inset-[34%] rounded-full bg-crimson" />
              <div className="absolute inset-[47%] rounded-full bg-ink" />
            </div>
            <div>
              <p className="text-[10px] tracking-[0.35em] text-crimson uppercase">Featured mix</p>
              <h3 className="mt-2 font-display text-4xl leading-[0.95] text-bone md:text-5xl">{featured.title}</h3>
              <p className="mt-2 text-xs tracking-[0.2em] text-mute uppercase">{featured.artist} · SoundCloud</p>
            </div>
          </div>

          <div className="col-span-12 md:col-span-7">
            <AnimatePresence mode="wait">
              {player ? (
                <motion.div
                  key="player"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6 }}
                  className="overflow-hidden border border-bone/10 bg-ink"
                >
                  <iframe
                    title={`${featured.title} — SoundCloud player`}
                    src={embed}
                    width="100%"
                    height="166"
                    allow="autoplay"
                    loading="lazy"
                    className="block"
                  />
                </motion.div>
              ) : (
                <motion.div
                  key="cta"
                  exit={{ opacity: 0, y: -8 }}
                  className="flex h-full flex-col justify-between gap-6 border border-bone/10 bg-ink/60 p-6 md:p-8"
                >
                  <Visualizer variant="line" bars={90} idle={0.5} className="h-14 w-full" />
                  <div className="flex flex-wrap items-center gap-4">
                    <button
                      type="button"
                      onClick={loadPlayer}
                      className="group inline-flex items-center gap-3 bg-crimson px-6 py-3.5 text-[11px] tracking-[0.3em] text-bone uppercase transition-colors hover:bg-wine"
                    >
                      <Play className="size-4 fill-current" strokeWidth={0} /> Play featured mix
                    </button>
                    <p className="text-[11px] text-mute">Loads the SoundCloud player.</p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Ambient experience */}
        <div data-reveal className="mt-16 grid grid-cols-12 items-center gap-6 md:mt-24">
          <div className="col-span-12 md:col-span-4">
            <p className="text-[10px] tracking-[0.35em] text-mute uppercase">Ambient intro · synthesized live in your browser</p>
            <button
              type="button"
              onClick={toggle}
              aria-pressed={on}
              className="group mt-4 inline-flex items-center gap-4 text-left"
            >
              <span className="grid size-14 place-items-center rounded-full border border-bone/20 transition-colors group-hover:border-crimson group-hover:bg-crimson">
                {on ? <Pause className="size-5" strokeWidth={1.5} /> : <Play className="size-5 translate-x-px" strokeWidth={1.5} />}
              </span>
              <span className="font-display text-3xl tracking-wide text-bone">{on ? "Pause the room" : "Play the room"}</span>
            </button>
          </div>
          <div className="col-span-12 md:col-span-8">
            <Visualizer bars={72} idle={0.22} className="h-28 w-full md:h-36" />
          </div>
        </div>

        {/* Listening links */}
        <div className="mt-20 grid gap-px overflow-hidden border border-bone/10 bg-bone/10 sm:grid-cols-2">
          {[
            { label: "SoundCloud", sub: "Mixes & sets", href: site.links.soundcloud, icon: <Headphones className="size-5" strokeWidth={1.25} /> },
            { label: "Instagram", sub: site.handle, href: site.links.instagram, icon: <InstagramIcon className="size-5" /> },
          ].map((l) => (
            <a
              key={l.label}
              href={l.href}
              target="_blank"
              rel="noreferrer"
              data-reveal
              className="group relative flex items-center justify-between overflow-hidden bg-ink p-6 md:p-8"
            >
              <span className="absolute inset-0 origin-bottom scale-y-0 bg-wine transition-transform duration-700 ease-(--ease-out-expo) group-hover:scale-y-100" />
              <span className="relative flex items-center gap-4">
                <span className="text-crimson transition-colors group-hover:text-bone">{l.icon}</span>
                <span>
                  <span className="block font-display text-3xl tracking-wide text-bone">{l.label}</span>
                  <span className="text-[10px] tracking-[0.3em] text-mute uppercase group-hover:text-bone/80">{l.sub}</span>
                </span>
              </span>
              <ArrowUpRight className="relative size-6 text-bone/60 transition-transform duration-500 group-hover:rotate-45 group-hover:text-bone" strokeWidth={1.25} />
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
