"use client";

import { useEffect, useRef, useState } from "react";

const HEADER = 54; // Instagram embed header (avatar + "View profile")
const FOOTER = 154; // "View more", actions, likes, comment box

/**
 * Official Instagram embed cropped to the post's photo/video only — header,
 * likes and comments are clipped away. Click opens the post on Instagram.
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
          tabIndex={-1}
          className="pointer-events-none absolute left-0 block border-0"
          style={{ top: -HEADER - 1, width: w, height: (total || w * 1.25 + HEADER + FOOTER) + 2 }}
        />
      )}
      {!total && <span aria-hidden className="absolute inset-0 animate-pulse bg-char" />}
    </div>
  );
}
