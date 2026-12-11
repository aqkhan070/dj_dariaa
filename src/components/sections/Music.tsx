"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { Play, Pause, ArrowUpRight, X } from "lucide-react";
import { site } from "@/content/site";
import type { CmsItem } from "@/lib/cms/types";
import { useReveal } from "@/lib/useReveal";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { SectionHeading } from "../ui/SectionHeading";
import { Visualizer } from "../sound/Visualizer";
import { useSound } from "../sound/SoundProvider";

type Player = { kind: "mixcloud" | "soundcloud" | "youtube" | "audio"; src: string };
type Track = { key: string; title: string; date: string; cover: string | null; player: Player | null; link?: string };

const RM = "(prefers-reduced-motion: reduce)";
const subscribeMotion = (cb: () => void) => {
  const m = window.matchMedia(RM);
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
};
/** True once on the client and motion is allowed (false on the server → plain list in SSR HTML). */
const useMotionOk = () =>
  useSyncExternalStore(subscribeMotion, () => !window.matchMedia(RM).matches, () => false);

function playerFor(link?: string, audio?: string): Player | null {
  if (audio) return { kind: "audio", src: audio };
  if (!link) return null;
  try {
    const u = new URL(link);
    if (u.hostname.includes("mixcloud.com")) return { kind: "mixcloud", src: u.pathname };
    if (u.hostname.includes("soundcloud.com")) return { kind: "soundcloud", src: link };
    if (u.hostname.includes("youtube.com") || u.hostname === "youtu.be") {
      const id = u.hostname === "youtu.be" ? u.pathname.slice(1) : u.searchParams.get("v");
      if (id) return { kind: "youtube", src: id };
    }
  } catch {}
  return null;
}

function playerSrc(p: Player) {
  switch (p.kind) {
    case "mixcloud":
      return `https://player-widget.mixcloud.com/widget/iframe/?hide_cover=1&mini=1&autoplay=1&feed=${encodeURIComponent(p.src)}`;
    case "soundcloud":
      return `https://w.soundcloud.com/player/?url=${encodeURIComponent(p.src)}&color=%23b51226&auto_play=true&hide_related=true&show_comments=false&show_user=true&show_reposts=false&show_teaser=false&visual=false`;
    case "youtube":
      return `https://www.youtube-nocookie.com/embed/${p.src}?autoplay=1&rel=0`;
    default:
      return p.src;
  }
}

export function Music({ songs = [] }: { songs?: CmsItem[] }) {
  const ref = useRef<HTMLElement>(null);
  useReveal(ref);
  const { playing: on, toggle, stop } = useSound();
  const [mix, setMix] = useState<string | null>(null);
  const { featured, genres, mixes } = site.music;

  // Official SoundCloud embed (track id form + encrypted-media permission).
  const scSrc = `https://w.soundcloud.com/player/?url=${encodeURIComponent(
    `https://api.soundcloud.com/tracks/${featured.trackId}`,
  )}&color=%23b51226&auto_play=false&hide_related=true&show_comments=false&show_user=true&show_reposts=false&show_teaser=false&visual=false`;

  // When the visitor interacts with any embedded player, fade the ambient bed out.
  useEffect(() => {
    const onBlur = () => {
      if (document.activeElement?.tagName === "IFRAME") stop();
    };
    window.addEventListener("blur", onBlur);
    return () => window.removeEventListener("blur", onBlur);
  }, [stop]);

  const tracks: Track[] = [
    ...songs.map((s) => ({
      key: s.id,
      title: s.title,
      date: (s.date ?? s.createdAt).slice(0, 7),
      cover: s.thumbnail ?? null,
      player: playerFor(s.link, s.media?.type === "audio" ? s.media.url : undefined),
      link: s.link,
    })),
    ...mixes.map((m) => ({ key: m.key, title: m.title, date: m.date, cover: m.cover, player: { kind: "mixcloud" as const, src: m.key } })),
  ];
  const active = tracks.find((m) => m.key === mix);

  // Playlist window: 3 tracks visible; scrolling slides the next ones in.
  const VISIBLE = 3;
  const rail = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const stRef = useRef<ScrollTrigger | null>(null);
  const extra = Math.max(0, tracks.length - VISIBLE);
  const windowed = useMotionOk() && extra > 0;

  useEffect(() => {
    const r = rail.current;
    const ul = list.current;
    if (!windowed || !r || !ul) return;
    const win = ul.parentElement!;
    const top = () => parseFloat(getComputedStyle(win).top) || 0;
    const row = () => (ul.firstElementChild as HTMLElement | null)?.offsetHeight ?? 80;
    const ctx = gsap.context(() => {
      const tw = gsap.to(ul, {
        y: () => -extra * row(),
        ease: "none",
        scrollTrigger: {
          trigger: r,
          start: () => `top ${top()}px`,
          end: () => `bottom ${top() + win.offsetHeight}px`,
          scrub: true,
          invalidateOnRefresh: true,
        },
      });
      stRef.current = tw.scrollTrigger ?? null;
    }, r);
    ScrollTrigger.refresh();
    return () => {
      ctx.revert();
      stRef.current = null;
    };
  }, [windowed, extra]);

  // Keyboard users: bring a focused track into the window by scrolling the page.
  const focusRow = (i: number) => {
    const st = stRef.current;
    if (!st || !list.current) return;
    list.current.parentElement!.scrollTop = 0;
    const p = Math.min(1, Math.max(0, (i - 1) / extra));
    window.scrollTo({ top: st.start + (st.end - st.start) * p });
  };

  return (
    <section ref={ref} id="music" aria-labelledby="music-h" className="relative overflow-x-clip bg-char/40 py-28 md:py-44">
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
              Driving basslines, hypnotic rhythms and powerful grooves — with Techno Bounce as one of her absolute
              favourite sounds.
            </p>
            <ul data-reveal className="mt-8 flex flex-wrap gap-2">
              {genres.map((g) => (
                <li key={g} className="border border-bone/15 px-3.5 py-2 text-[10px] tracking-[0.28em] text-bone/85 uppercase">
                  {g}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Featured mix */}
        <div data-reveal className="mt-20 grid grid-cols-12 gap-6 border-t border-bone/10 pt-10 md:mt-28 md:gap-10">
          <div className="group relative col-span-12 aspect-square overflow-hidden bg-char sm:col-span-5 lg:col-span-4">
            <Image
              src={featured.artwork}
              alt={`${featured.title} — cover`}
              fill
              sizes="(min-width:1024px) 30vw, (min-width:640px) 40vw, 100vw"
              className="object-cover transition-transform duration-[1.6s] ease-(--ease-out-expo) group-hover:scale-105"
            />
          </div>
          <div className="col-span-12 flex flex-col justify-between gap-8 sm:col-span-7 lg:col-span-8">
            <div>
              <p className="text-[10px] tracking-[0.35em] text-crimson uppercase">Featured mix · SoundCloud</p>
              <h3 className="mt-3 font-display text-5xl leading-[0.92] text-bone md:text-7xl">{featured.title}</h3>
              <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-mute">{featured.blurb}</p>
            </div>
            <div className="overflow-hidden border border-bone/10 bg-ink">
              <iframe
                title={`${featured.title} — SoundCloud player`}
                src={scSrc}
                width="100%"
                height="166"
                allow="autoplay; encrypted-media"
                loading="lazy"
                className="block"
              />
            </div>
          </div>
        </div>

        {/* Mixcloud archive */}
        <div className="mt-20 md:mt-28">
          <div data-reveal className="mb-6 flex items-end justify-between">
            <p className="text-[10px] tracking-[0.35em] text-mute uppercase">
              Mixes & tracks <span className="text-crimson">/</span> Mixcloud · SoundCloud
            </p>
            <a
              href={site.links.mixcloud}
              target="_blank"
              rel="noreferrer"
              className="group flex items-center gap-2 text-[10px] tracking-[0.3em] text-bone/80 uppercase hover:text-bone"
            >
              All mixes <ArrowUpRight className="size-3.5 transition-transform group-hover:rotate-45" strokeWidth={1.5} />
            </a>
          </div>
          <div
            ref={rail}
            className="relative [--row:5.25rem] md:[--row:6rem]"
            style={windowed ? { height: `calc(var(--row) * ${VISIBLE + 0.4} + ${extra} * var(--row) * 0.85)` } : undefined}
          >
          <div
            data-reveal
            className={
              windowed
                ? "sticky top-[max(6rem,calc(50svh-var(--row)*1.7))] h-[calc(var(--row)*3.4)] overflow-hidden border-t border-bone/10 [mask-image:linear-gradient(to_bottom,transparent,#000_0.75rem,#000_calc(100%-var(--row)*0.4),transparent)]"
                : "border-t border-bone/10"
            }
          >
          <ul ref={list} className="will-change-transform">
            {tracks.map((m, i) => {
              const isActive = m.key === mix;
              return (
                <li key={m.key} {...(windowed ? {} : { "data-reveal": true, "data-delay": i * 0.04 })} className={windowed ? "h-(--row)" : undefined}>
                  <button
                    onFocus={windowed ? () => focusRow(i) : undefined}
                    type="button"
                    onClick={() => {
                      if (!m.player) {
                        if (m.link) window.open(m.link, "_blank", "noopener");
                        return;
                      }
                      stop();
                      setMix(isActive ? null : m.key);
                    }}
                    aria-pressed={isActive}
                    data-sound-stop
                    className="group grid h-full w-full grid-cols-[auto_1fr_auto] items-center gap-4 border-b border-bone/10 py-3 text-left transition-colors hover:bg-char/70 md:grid-cols-[3rem_auto_1fr_auto_auto] md:gap-6"
                  >
                    <span className="hidden text-[10px] tracking-[0.3em] text-mute md:block">{String(i + 1).padStart(2, "0")}</span>
                    <span className="relative size-14 overflow-hidden bg-char md:size-16">
                      {m.cover && (
                        <Image src={m.cover} alt="" fill sizes="64px" unoptimized={!m.cover.startsWith("/media/")} className="object-cover transition-transform duration-700 group-hover:scale-110" />
                      )}
                      <span className={`absolute inset-0 grid place-items-center bg-ink/60 transition-opacity ${isActive ? "opacity-100" : "opacity-0 group-hover:opacity-100"}`}>
                        {isActive ? <Pause className="size-4 text-bone" /> : <Play className="size-4 fill-bone text-bone" />}
                      </span>
                    </span>
                    <span className={`font-display text-2xl leading-none tracking-wide transition-colors md:text-4xl ${isActive ? "text-crimson" : "text-bone group-hover:text-crimson"}`}>
                      {m.title}
                    </span>
                    <span className="hidden text-[10px] tracking-[0.3em] text-mute uppercase md:block">{m.date.replace("-", " · ")}</span>
                    <ArrowUpRight className="size-5 text-bone/40 transition-transform duration-500 group-hover:rotate-45 group-hover:text-bone" strokeWidth={1.25} />
                  </button>
                </li>
              );
            })}
          </ul>
          </div>
          </div>
        </div>

        {/* Ambient experience */}
        <div data-reveal className="mt-16 grid grid-cols-12 items-center gap-6 md:mt-24">
          <div className="col-span-12 md:col-span-4">
            <p className="text-[10px] tracking-[0.35em] text-mute uppercase">Ambient intro · synthesized live in your browser</p>
            <button type="button" onClick={toggle} data-sound-toggle aria-pressed={on} className="group mt-4 inline-flex items-center gap-4 text-left">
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

      </div>

      {/* Sticky Mixcloud mini-player */}
      <AnimatePresence>
        {active && (
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-x-0 bottom-0 z-40 border-t border-crimson/40 bg-ink/95 backdrop-blur"
          >
            <div className="mx-auto flex max-w-[1440px] items-center gap-3 px-3 py-2 md:px-10">
              {active.player?.kind === "audio" ? (
                <audio key={active.key} src={active.player.src} controls autoPlay className="block h-12 flex-1" aria-label={`${active.title} — audio player`} />
              ) : active.player?.kind === "youtube" ? (
                <div className="flex flex-1 items-center gap-4">
                  <iframe
                    key={active.key}
                    title={`${active.title} — YouTube player`}
                    src={playerSrc(active.player)}
                    allow="autoplay; encrypted-media; picture-in-picture"
                    className="block aspect-video h-24 md:h-32"
                  />
                  <span className="truncate font-display text-2xl text-bone">{active.title}</span>
                </div>
              ) : active.player ? (
                <iframe
                  key={active.key}
                  title={`${active.title} — player`}
                  src={playerSrc(active.player)}
                  width="100%"
                  height={active.player.kind === "soundcloud" ? 120 : 60}
                  allow="autoplay; encrypted-media"
                  className="block flex-1"
                />
              ) : null}
              <button type="button" onClick={() => setMix(null)} aria-label="Close player" className="p-2 text-bone/70 hover:text-crimson">
                <X className="size-5" strokeWidth={1.5} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
