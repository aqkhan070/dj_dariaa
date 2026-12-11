"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { ArrowUpRight, MapPin, Play } from "lucide-react";
import { site } from "@/content/site";
import type { CmsItem } from "@/lib/cms/types";
import { useReveal } from "@/lib/useReveal";
import { useSound } from "../sound/SoundProvider";
import { SectionHeading } from "../ui/SectionHeading";
import { Media } from "../ui/Media";

const fmt = (iso: string) => {
  const d = new Date(`${iso}T00:00:00`);
  return {
    day: d.toLocaleDateString("en-GB", { day: "2-digit" }),
    mon: d.toLocaleDateString("en-GB", { month: "short" }).toUpperCase(),
    year: d.getFullYear(),
  };
};

type Row = { key: string; date: string; title: string; venue?: string; city?: string; thumb?: string; link?: string; note?: string };

export function Events({ events = [] }: { events?: CmsItem[] }) {
  const ref = useRef<HTMLElement>(null);
  useReveal(ref);
  const { stop } = useSound();
  const [video, setVideo] = useState(false);
  const { residency, media, youtube } = site.events;
  const dates: Row[] = [
    ...site.events.dates.map((e) => ({ key: e.date + e.title, ...e })),
    ...events.map((e) => ({
      key: e.id,
      date: e.date ?? e.createdAt.slice(0, 10),
      title: e.title,
      venue: e.venue,
      city: e.city,
      thumb: e.thumbnail ?? (e.media?.type === "image" ? e.media.url : undefined),
      link: e.link,
      note: e.subtitle,
    })),
  ].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <section ref={ref} id="events" aria-labelledby="events-h" className="relative bg-ink py-28 md:py-44">
      <div className="mx-auto max-w-[1440px] px-5 md:px-10">
        <SectionHeading
          id="events-h"
          index="03"
          kicker="Events & Performances"
          lines={["Where the", <>night <span className="text-crimson">happens.</span></>]}
        />

        {/* Residency */}
        <div data-reveal className="group relative mt-20 grid grid-cols-12 items-center gap-6 overflow-hidden border-y border-bone/10 py-10 md:mt-28 md:py-14">
          <span aria-hidden className="absolute inset-0 origin-left scale-x-0 bg-gradient-to-r from-wine/60 to-transparent transition-transform duration-1000 ease-(--ease-out-expo) group-hover:scale-x-100" />
          <p className="relative col-span-12 text-[10px] tracking-[0.35em] text-crimson uppercase md:col-span-2">
            Residency
            <br />
            <span className="text-mute">Ongoing</span>
          </p>
          <p className="relative col-span-12 font-display text-[clamp(3rem,9vw,8rem)] leading-[0.85] text-bone md:col-span-7">
            {residency.venue}
          </p>
          <p className="relative col-span-12 flex items-center gap-2 text-[11px] tracking-[0.3em] text-bone/80 uppercase md:col-span-3 md:justify-end">
            <MapPin className="size-3.5 text-crimson" strokeWidth={1.5} />
            {residency.city} · {residency.role}
          </p>
        </div>

        {/* Dates — only confirmed entries from content file */}
        <div className="mt-2">
          {dates.length > 0 ? (
            <ul>
              {dates.map((e) => {
                const d = fmt(e.date);
                const Tag = e.link ? "a" : "div";
                return (
                  <li key={e.key} data-reveal>
                    <Tag
                      {...(e.link ? { href: e.link, target: "_blank", rel: "noreferrer" } : {})}
                      className="group grid grid-cols-[auto_1fr_auto] items-center gap-4 border-b border-bone/10 py-5 transition-colors hover:bg-char/60 md:grid-cols-[9rem_5rem_1fr_auto_auto] md:gap-8 md:py-6"
                    >
                      <span className="font-display text-3xl leading-none text-bone md:text-4xl">
                        {d.day} <span className="text-crimson">{d.mon}</span>
                        <span className="mt-1 block font-sans text-[10px] tracking-[0.3em] text-mute">{d.year}</span>
                      </span>
                      <span className="relative hidden size-20 overflow-hidden bg-char md:block">
                        {e.thumb && <Image src={e.thumb} alt="" fill sizes="80px" unoptimized={!e.thumb.startsWith("/media/")} className="object-cover" />}
                      </span>
                      <span className="min-w-0">
                        <span className="block font-display text-2xl leading-none tracking-wide text-bone transition-colors group-hover:text-crimson md:text-4xl">{e.title}</span>
                        {e.note && <span className="mt-1.5 block text-sm text-mute">{e.note}</span>}
                        <span className="mt-1.5 block text-[10px] tracking-[0.3em] text-mute uppercase md:hidden">
                          {[e.venue, e.city].filter(Boolean).join(" · ")}
                        </span>
                      </span>
                      <span className="hidden text-right text-[11px] tracking-[0.3em] text-mute uppercase md:block">
                        {[e.venue, e.city].filter(Boolean).join(" · ")}
                      </span>
                      {e.link ? (
                        <ArrowUpRight className="size-5 text-bone/40 transition-transform duration-500 group-hover:rotate-45 group-hover:text-bone" strokeWidth={1.25} />
                      ) : (
                        <span />
                      )}
                    </Tag>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div data-reveal className="flex flex-col items-start justify-between gap-6 border-b border-bone/10 py-8 md:flex-row md:items-center">
              <p className="max-w-xl text-[15px] leading-relaxed text-mute">
                Clubs, luxury venues, festivals, private events and international stages. Upcoming dates are announced
                first on Instagram.
              </p>
              <a href={site.links.instagram} target="_blank" rel="noreferrer" className="group inline-flex items-center gap-3 text-[11px] tracking-[0.3em] text-bone uppercase">
                <span className="border-b border-crimson pb-1">Latest dates on Instagram</span>
                <ArrowUpRight className="size-4 transition-transform group-hover:rotate-45" strokeWidth={1.5} />
              </a>
            </div>
          )}
        </div>

        {/* Live sets (YouTube) + performance photo */}
        <div className="mt-20 grid grid-cols-12 gap-6 md:mt-28">
          <figure className="col-span-12 md:col-span-8">
            <div data-reveal-img className="relative aspect-video overflow-hidden bg-char">
              <div className="absolute inset-0">
                {video ? (
                  <iframe
                    title={`DJ Darya — ${youtube.title} (YouTube)`}
                    src={`https://www.youtube-nocookie.com/embed/videoseries?list=${youtube.playlistId}&autoplay=1&rel=0`}
                    allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                    allowFullScreen
                    className="absolute inset-0 h-full w-full"
                  />
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      stop();
                      setVideo(true);
                    }}
                    data-sound-stop
                    aria-label={`Play ${youtube.title} on YouTube`}
                    className="group absolute inset-0 block"
                  >
                    <Image
                      src={youtube.thumb}
                      alt="DJ Darya live set"
                      fill
                      sizes="(min-width:768px) 66vw, 100vw"
                      className="object-cover transition-transform duration-[1.6s] ease-(--ease-out-expo) group-hover:scale-105"
                    />
                    <span className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/20 to-transparent" />
                    <span className="absolute inset-0 grid place-items-center">
                      <span className="grid size-20 place-items-center rounded-full bg-crimson shadow-[0_0_60px_rgb(181_18_38/0.6)] transition-transform duration-500 group-hover:scale-110 md:size-24">
                        <Play className="size-7 translate-x-0.5 fill-bone text-bone" />
                      </span>
                    </span>
                    <span className="absolute bottom-5 left-5 text-left md:bottom-8 md:left-8">
                      <span className="block text-[10px] tracking-[0.35em] text-crimson uppercase">YouTube playlist</span>
                      <span className="mt-1 block font-display text-3xl text-bone md:text-5xl">{youtube.title}</span>
                    </span>
                  </button>
                )}
              </div>
            </div>
          </figure>
          <figure className="col-span-10 col-start-3 md:col-span-4 md:col-start-9 md:mt-32">
            <div data-reveal-img className="group relative aspect-[3/4] overflow-hidden bg-char">
              <div className="absolute inset-0 transition-transform duration-[1.6s] ease-(--ease-out-expo) group-hover:scale-105">
                <Media slot={media[0]} sizes="(min-width:768px) 33vw, 80vw" />
              </div>
            </div>
          </figure>
        </div>
      </div>
    </section>
  );
}
