"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { site, socials } from "@/content/site";
import type { CmsItem } from "@/lib/cms/types";
import { SocialIcon } from "../ui/SocialIcon";

const isInstagram = (u?: string) => !!u && /instagram\.com\/(p|reel|tv)\/([\w-]+)/i.test(u);
const permalink = (u: string) => {
  const m = u.match(/instagram\.com\/(p|reel|tv)\/([\w-]+)/i);
  return m ? `https://www.instagram.com/${m[1]}/${m[2]}/` : u;
};

/** Official Instagram embed (full post + caption), auto-sized via Instagram's MEASURE messages. */
function IgEmbed({ url }: { url: string }) {
  const ref = useRef<HTMLIFrameElement>(null);
  const [h, setH] = useState(720);
  useEffect(() => {
    const onMsg = (e: MessageEvent) => {
      if (!/instagram\.com$/.test(new URL(e.origin).hostname) || e.source !== ref.current?.contentWindow) return;
      try {
        const d = typeof e.data === "string" ? JSON.parse(e.data) : e.data;
        if (d?.type === "MEASURE" && d.details?.height) setH(Math.ceil(d.details.height));
      } catch {}
    };
    window.addEventListener("message", onMsg);
    return () => window.removeEventListener("message", onMsg);
  }, []);
  return (
    <iframe
      ref={ref}
      title="Instagram post by @dj.daria.dxb"
      src={`${url}embed/captioned/`}
      loading="lazy"
      scrolling="no"
      allowTransparency
      allow="encrypted-media; fullscreen"
      style={{ height: h }}
      className="block w-full rounded-[3px] border-0 bg-white"
    />
  );
}

/** Full official Instagram post embeds + custom posts added in /admin. */
export function InstagramFeed({ posts }: { posts: CmsItem[] }) {
  const ig = socials.find((s) => s.id === "instagram")!;

  const embeds = [
    ...posts.filter((p) => isInstagram(p.link)).map((p) => permalink(p.link!)),
    ...site.instagramPosts.map(permalink),
  ].filter((v, i, a) => a.indexOf(v) === i);
  const custom = posts.filter((p) => !isInstagram(p.link));

  return (
    <div className="mx-auto mt-24 max-w-[1440px] px-5 md:mt-36 md:px-10">
      <div data-reveal className="flex flex-col justify-between gap-6 border-t border-bone/10 pt-10 sm:flex-row sm:items-end">
        <div className="flex items-center gap-4">
          <span className="grid size-14 place-items-center rounded-2xl bg-bone/[0.04] ring-1 ring-bone/10">
            <SocialIcon id="instagram" tone="brand" className="size-7" />
          </span>
          <div>
            <p className="text-[10px] tracking-[0.35em] text-crimson uppercase">On Instagram · {site.instagramFollowers} followers</p>
            <p className="mt-1 font-display text-4xl leading-none text-bone md:text-5xl">{site.handle}</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-3">
          <a href={ig.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full border border-bone/20 px-5 py-3 text-[10px] tracking-[0.28em] text-bone uppercase transition-colors hover:border-bone/60">
            View profile <ArrowUpRight className="size-3.5" strokeWidth={1.5} />
          </a>
          <a href={ig.href} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#f58529] via-[#dd2a7b] to-[#8134af] px-5 py-3 text-[10px] font-medium tracking-[0.28em] text-bone uppercase transition-transform hover:scale-[1.03]">
            <SocialIcon id="instagram" className="size-4" /> Message
          </a>
        </div>
      </div>

      <div className="mt-10 columns-1 gap-6 sm:columns-2 lg:columns-3">
        {custom.map((p) => (
          <article key={p.id} className="mb-6 break-inside-avoid overflow-hidden rounded-[3px] border border-bone/10 bg-char/60">
            {p.media?.type === "video" ? (
              <video src={p.media.url} poster={p.thumbnail} controls playsInline preload="none" className="block h-auto w-full" />
            ) : (p.media?.url ?? p.thumbnail) ? (
              <Image
                src={(p.media?.url ?? p.thumbnail)!}
                alt={p.title}
                width={1000}
                height={1250}
                sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw"
                unoptimized={!(p.media?.url ?? p.thumbnail)!.startsWith("/media/")}
                className="block h-auto w-full"
              />
            ) : null}
            <div className="p-5">
              {p.subtitle && <p className="text-[10px] tracking-[0.3em] text-crimson uppercase">{p.subtitle}</p>}
              <h3 className="mt-1 font-display text-3xl leading-none text-bone">{p.title}</h3>
              {p.description && <p className="mt-3 text-sm leading-relaxed whitespace-pre-line text-mute">{p.description}</p>}
              {p.link && (
                <a href={p.link} target="_blank" rel="noreferrer" className="mt-4 inline-flex items-center gap-2 text-[10px] tracking-[0.28em] text-bone uppercase hover:text-crimson">
                  Open <ArrowUpRight className="size-3.5" strokeWidth={1.5} />
                </a>
              )}
            </div>
          </article>
        ))}
        {embeds.map((u) => (
          <div key={u} className="mb-6 break-inside-avoid">
            <IgEmbed url={u} />
          </div>
        ))}
      </div>
    </div>
  );
}
