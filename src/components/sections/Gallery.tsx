"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, ChevronLeft, ChevronRight, Play, X } from "lucide-react";
import { site, type GalleryTile } from "@/content/site";
import type { CmsItem } from "@/lib/cms/types";
import type { IgPost } from "@/lib/instagram";
import { SocialIcon } from "../ui/SocialIcon";
import { Moments } from "./Moments";
import { IgPhoto } from "../ui/IgPhoto";
import { useReveal } from "@/lib/useReveal";
import { SectionHeading } from "../ui/SectionHeading";
import { InstagramFeed } from "./InstagramFeed";

type Filter = "all" | "image" | "video";

/** Muted looping clip that only plays while on screen. */
function Clip({ tile }: { tile: GalleryTile }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const io = new IntersectionObserver(
      ([e]) => (e.isIntersecting ? v.play().catch(() => {}) : v.pause()),
      { threshold: 0.35 },
    );
    io.observe(v);
    return () => io.disconnect();
  }, []);
  return (
    <video
      ref={ref}
      src={tile.src}
      poster={tile.poster}
      muted
      loop
      playsInline
      preload="none"
      aria-label={tile.alt}
      width={tile.w}
      height={tile.h}
      className="block h-auto w-full"
    />
  );
}

const igLink = (u?: string) => {
  const m = u?.match(/instagram\.com\/(p|reel|tv)\/([\w-]+)/i);
  return m ? `https://www.instagram.com/${m[1]}/${m[2]}/` : undefined;
};

function fromCms(items: CmsItem[]): GalleryTile[] {
  const out: GalleryTile[] = [];
  for (const it of items) {
    if (it.kind === "song") continue;
    const m = it.media && it.media.type !== "audio" ? it.media : null;
    const src = m?.url ?? it.thumbnail;
    const ig = igLink(it.link);
    if (!src) {
      if (ig) out.push({ src: ig, embed: ig, href: ig, kind: "image", alt: it.title, w: 1080, h: 1350, tag: it.subtitle || it.title });
      continue;
    }
    out.push({
      src,
      kind: m?.type === "video" ? "video" : "image",
      poster: m?.type === "video" ? it.thumbnail : undefined,
      alt: it.title,
      w: 1000,
      h: m?.type === "video" ? 1333 : 1250,
      tag: it.kind === "event" ? it.title : it.subtitle || it.title,
      href: ig,
    });
  }
  return out;
}

function fromInstagram(posts: IgPost[]): GalleryTile[] {
  return posts.map((p) => ({
    src: p.video ?? p.image,
    poster: p.video ? p.image : undefined,
    kind: p.video ? "video" : "image",
    alt: p.caption ? p.caption.slice(0, 120) : "Instagram post by @dj.daria.dxb",
    w: 1080,
    h: 1350,
    tag: p.caption ? p.caption.split(String.fromCharCode(10))[0].slice(0, 70) : "Instagram",
    href: p.permalink,
  }));
}

export function Gallery({ items = [], igPosts = [] }: { items?: CmsItem[]; igPosts?: IgPost[] }) {
  const ref = useRef<HTMLElement>(null);
  useReveal(ref);
  const [filter, setFilter] = useState<Filter>("all");
  const [open, setOpen] = useState<number | null>(null);

  const all = useMemo(() => [...fromCms(items), ...fromInstagram(igPosts), ...site.gallery], [items, igPosts]);
  const tiles = useMemo(() => all.filter((t) => filter === "all" || (t.kind ?? "image") === filter), [all, filter]);
  const nav = useMemo(() => tiles.filter((t) => !t.embed), [tiles]);
  const current = open != null ? nav[open] : null;

  const step = useCallback(
    (d: number) => setOpen((o) => (o == null ? o : (o + d + nav.length) % nav.length)),
    [nav.length],
  );

  useEffect(() => {
    if (open == null) return;
    const k = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [open, step]);

  const counts: Record<Filter, number> = {
    all: all.length,
    image: all.filter((t) => (t.kind ?? "image") === "image").length,
    video: all.filter((t) => t.kind === "video").length,
  };

  return (
    <section ref={ref} id="gallery" aria-labelledby="gallery-h" className="relative bg-ink py-28 md:py-44">
      <div className="mx-auto max-w-[1440px] px-5 md:px-10">
        <div className="flex flex-col justify-between gap-10 lg:flex-row lg:items-end">
          <SectionHeading
            id="gallery-h"
            index="04"
            kicker="Gallery"
            lines={[<>Frames <span className="text-outline">from</span></>, <>the <span className="text-crimson">booth.</span></>]}
          />
          <div data-reveal role="tablist" aria-label="Filter gallery" className="flex flex-wrap gap-2">
            {(["all", "image", "video"] as Filter[]).map((f) => (
              <button
                key={f}
                type="button"
                role="tab"
                aria-selected={filter === f}
                onClick={() => setFilter(f)}
                className={`rounded-full border px-4 py-2 text-[10px] tracking-[0.28em] uppercase transition-colors ${
                  filter === f ? "border-crimson bg-crimson text-bone" : "border-bone/15 text-bone/75 hover:border-bone/40"
                }`}
              >
                {f === "all" ? "All" : f === "image" ? "Photos" : "Videos"} <span className="opacity-60">{counts[f]}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Masonry */}
        <ul className="mt-14 columns-2 gap-3 md:mt-20 md:columns-3 md:gap-5 xl:columns-4">
          {tiles.map((t) => (
            <li key={t.href ?? t.src} className="mb-3 break-inside-avoid md:mb-5">
              {t.embed ? (
                <a
                  href={t.embed}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`${t.alt} — open on Instagram`}
                  className="group relative block w-full overflow-hidden rounded-[3px] bg-char"
                >
                  <IgPhoto url={t.embed} alt={t.alt} />
                  <span aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/85 via-transparent to-transparent opacity-80 transition-opacity duration-500 md:opacity-0 md:group-hover:opacity-100" />
                  <span className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-3 md:p-4">
                    <span className="text-[9px] leading-snug tracking-[0.25em] text-bone uppercase md:text-[10px] md:opacity-0 md:transition-opacity md:duration-500 md:group-hover:opacity-100">
                      {t.tag}
                    </span>
                    <span className="grid size-7 shrink-0 place-items-center rounded-full bg-ink/60 backdrop-blur">
                      <SocialIcon id="instagram" className="size-3.5 text-bone" />
                    </span>
                  </span>
                </a>
              ) : (
              <button
                type="button"
                onClick={() => setOpen(nav.indexOf(t))}
                aria-label={`Open ${t.alt}`}
                className="group relative block w-full overflow-hidden rounded-[3px] bg-char text-left"
              >
                {t.kind === "video" ? (
                  <Clip tile={t} />
                ) : (
                  <Image
                    src={t.src}
                    alt={t.alt}
                    width={t.w}
                    height={t.h}
                    sizes="(min-width:1280px) 25vw, (min-width:768px) 33vw, 50vw"
                    unoptimized={!t.src.startsWith("/media/")}
                    className="block h-auto w-full transition-[transform,filter] duration-[1.2s] ease-(--ease-out-expo) group-hover:scale-[1.03] group-hover:brightness-110"
                  />
                )}
                <span aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/85 via-transparent to-transparent opacity-80 transition-opacity duration-500 md:opacity-0 md:group-hover:opacity-100" />
                <span className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-3 md:p-4">
                  <span className="text-[9px] leading-snug tracking-[0.25em] text-bone uppercase md:translate-y-2 md:text-[10px] md:opacity-0 md:transition-all md:duration-500 md:group-hover:translate-y-0 md:group-hover:opacity-100">
                    {t.tag}
                  </span>
                  {t.href && (
                    <span className="grid size-7 shrink-0 place-items-center rounded-full bg-ink/60 backdrop-blur">
                      <SocialIcon id="instagram" className="size-3.5 text-bone" />
                    </span>
                  )}
                  {t.kind === "video" && !t.href && (
                    <span className="grid size-7 shrink-0 place-items-center rounded-full bg-ink/60 backdrop-blur">
                      <Play className="size-3 fill-bone text-bone" />
                    </span>
                  )}
                </span>
                <span aria-hidden className="absolute bottom-0 left-0 h-px w-full origin-left scale-x-0 bg-crimson transition-transform duration-700 group-hover:scale-x-100" />
              </button>
              )}
            </li>
          ))}
        </ul>
      </div>

      <Moments />

      <InstagramFeed />

      <AnimatePresence>
        {current && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={current.alt}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[70] grid place-items-center bg-ink/95 p-4 backdrop-blur md:p-10"
            onClick={() => setOpen(null)}
            data-lenis-prevent
          >
            <motion.div
              key={current.src}
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="relative flex h-[78vh] w-full max-w-6xl items-center justify-center"
              onClick={(e) => e.stopPropagation()}
            >
              {current.kind === "video" ? (
                <video src={current.src} poster={current.poster} controls autoPlay playsInline className="max-h-full max-w-full" />
              ) : (
                <Image src={current.src} alt={current.alt} fill sizes="90vw" unoptimized={!current.src.startsWith("/media/")} className="object-contain" />
              )}
            </motion.div>
            <p className="absolute bottom-5 left-1/2 w-[80vw] -translate-x-1/2 text-center text-[10px] tracking-[0.3em] text-bone/80 uppercase">
              {current.tag} <span className="text-mute">· {open! + 1}/{nav.length}</span>
              {current.href && (
                <a
                  href={current.href}
                  target="_blank"
                  rel="noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="mt-3 flex items-center justify-center gap-2 text-bone hover:text-crimson"
                >
                  <SocialIcon id="instagram" className="size-3.5" /> View on Instagram <ArrowUpRight className="size-3.5" />
                </a>
              )}
            </p>
            {nav.length > 1 && (
              <>
                <button
                  type="button"
                  aria-label="Previous"
                  onClick={(e) => {
                    e.stopPropagation();
                    step(-1);
                  }}
                  className="absolute top-1/2 left-1 -translate-y-1/2 p-3 text-bone/70 hover:text-crimson md:left-6"
                >
                  <ChevronLeft className="size-8" strokeWidth={1} />
                </button>
                <button
                  type="button"
                  aria-label="Next"
                  onClick={(e) => {
                    e.stopPropagation();
                    step(1);
                  }}
                  className="absolute top-1/2 right-1 -translate-y-1/2 p-3 text-bone/70 hover:text-crimson md:right-6"
                >
                  <ChevronRight className="size-8" strokeWidth={1} />
                </button>
              </>
            )}
            <button type="button" aria-label="Close" onClick={() => setOpen(null)} className="absolute top-5 right-5 text-bone hover:text-crimson">
              <X className="size-7" strokeWidth={1.25} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
