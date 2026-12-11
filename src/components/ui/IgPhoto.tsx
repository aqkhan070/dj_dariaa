"use client";

import { useEffect, useRef, useState } from "react";
import { SocialIcon } from "./SocialIcon";

const HEADER = 54; // Instagram embed header (avatar + "View profile")
const FOOTER = 154; // "View more", actions, likes, comment box

/** Normalise any post / reel link to its canonical permalink. */
export const igPermalink = (u?: string) => {
  const m = u?.match(/instagram\.com\/(p|reel|tv)\/([\w-]+)/i);
  return m ? `https://www.instagram.com/${m[1]}/${m[2]}/` : undefined;
};

/**
 * Official Instagram embed cropped to the post's photo/video only — header,
 * likes and comments are clipped away. Carousel arrows and video play stay
 * usable inside the frame.
 */
export function IgPhoto({ url, alt }: { url: string; alt: string }) {
  const box = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const [w, setW] = useState(0);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(Math.round(e.contentRect.width)));
    ro.observe(el);
    const onMsg = (e: MessageEvent) => {
      if (e.source !== frame.current?.contentWindow) return;
      try {
        const d = typeof e.data === "string" ? JSON.parse(e.data) : e.data;
        if (d?.type === "MEASURE" && d.details?.height) setTotal(d.details.height);
      } catch {}
    };
    window.addEventListener("message", onMsg);
    return () => {
      ro.disconnect();
      window.removeEventListener("message", onMsg);
    };
  }, []);

  // Media height = reported embed height minus the fixed chrome; 4:5 until measured.
  const media = total ? Math.max(w * 0.5, total - HEADER - FOOTER - 1) : w * 1.25;

  return (
    <div ref={box} className="relative w-full overflow-hidden bg-char" style={{ height: media || undefined, aspectRatio: w ? undefined : "4 / 5" }}>
      {w > 0 && (
        <iframe
          ref={frame}
          title={alt}
          src={`${url}embed/`}
          loading="lazy"
          scrolling="no"
          className="absolute left-0 block border-0"
          style={{ top: -HEADER - 1, width: w, height: (total || w * 1.25 + HEADER + FOOTER) + 2 }}
        />
      )}
      {!total && <span aria-hidden className="pointer-events-none absolute inset-0 animate-pulse bg-char" />}
    </div>
  );
}

/** Gallery-style tile: cropped post + small "open on Instagram" badge. */
export function IgTile({ url, label }: { url: string; label?: string }) {
  return (
    <div className="group relative w-full overflow-hidden rounded-[3px] bg-char">
      <IgPhoto url={url} alt={label ?? "Instagram post by @dj.daria.dxb"} />
      <a
        href={url}
        target="_blank"
        rel="noreferrer"
        aria-label="Open this post on Instagram"
        className="absolute top-2 right-2 grid size-8 place-items-center rounded-full bg-ink/70 text-bone backdrop-blur transition-colors hover:bg-crimson"
      >
        <SocialIcon id="instagram" className="size-4" />
      </a>
      {label && (
        <span className="pointer-events-none absolute bottom-0 left-0 m-2 rounded-full bg-ink/70 px-2.5 py-1 text-[9px] tracking-[0.22em] text-bone uppercase backdrop-blur">
          {label}
        </span>
      )}
    </div>
  );
}
