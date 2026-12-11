"use client";

import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { site, socials } from "@/content/site";
import { SocialIcon } from "../ui/SocialIcon";
import { IgTile, igPermalink } from "../ui/IgPhoto";

const STEP = 8;

/** Instagram profile strip + her posts (photo-only official embeds). */
export function InstagramFeed({ posts = [], hidden = [] }: { posts?: (string | undefined)[]; hidden?: string[] }) {
  const ig = socials.find((s) => s.id === "instagram")!;
  const [shown, setShown] = useState(STEP);
  const all = [...posts, ...site.instagram.posts.filter((u) => !hidden.includes(u))]
    .map((u) => igPermalink(u))
    .filter((u, i, a): u is string => !!u && a.indexOf(u) === i);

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

      {all.length > 0 && (
        <>
          <ul className="mt-10 columns-2 gap-3 md:columns-3 md:gap-5 xl:columns-4">
            {all.slice(0, shown).map((u) => (
              <li key={u} className="mb-3 break-inside-avoid md:mb-5">
                <IgTile url={u} />
              </li>
            ))}
          </ul>
          {shown < all.length && (
            <div className="mt-8 flex justify-center">
              <button
                type="button"
                onClick={() => setShown((n) => n + 12)}
                className="rounded-full border border-bone/20 px-6 py-3 text-[10px] tracking-[0.3em] text-bone uppercase transition-colors hover:border-crimson hover:bg-crimson"
              >
                Show more posts <span className="opacity-60">({all.length - shown})</span>
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
