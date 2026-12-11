"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { moments } from "@/content/site";

/** Muted looping clip that only plays while on screen (saves data + CPU). */
function Clip({ src, poster, label, className = "" }: { src: string; poster: string; label: string; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const v = ref.current;
    if (!v || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          if (v.preload !== "auto") v.preload = "auto";
          v.play().catch(() => {});
        } else v.pause();
      },
      { threshold: 0.35 },
    );
    io.observe(v);
    return () => io.disconnect();
  }, []);

  return (
    <figure className={`group relative overflow-hidden border border-bone/10 bg-char ${className}`}>
      <video
        ref={ref}
        src={src}
        poster={poster}
        muted
        loop
        playsInline
        preload="none"
        aria-label={label}
        className="absolute inset-0 h-full w-full object-contain transition-[filter] duration-500 group-hover:brightness-110"
      />
      <span aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/70 via-transparent to-transparent" />
      <figcaption className="absolute bottom-3 left-3 flex items-center gap-2 whitespace-nowrap text-[9px] tracking-[0.3em] text-bone/85 uppercase md:bottom-4 md:left-4 md:text-[10px]">
        <span className="size-1.5 rounded-full bg-crimson" aria-hidden />
        {label}
      </figcaption>
    </figure>
  );
}

export function Moments() {
  return (
    <div className="mx-auto max-w-[1440px] px-5 pb-28 md:px-10 md:pb-44">
      <div className="grid grid-cols-12 gap-x-6 gap-y-8 md:grid-rows-[auto_1fr] md:gap-y-10">
        {/* Heading — top right on desktop, first on mobile */}
        <div className="col-span-12 md:col-span-7 md:col-start-6 md:row-start-1 md:pl-6">
          <p data-reveal className="flex items-center gap-4 text-[11px] tracking-[0.35em] text-mute uppercase">
            <span className="text-crimson">{moments.title}</span>
            <span className="h-px w-10 bg-bone/20" aria-hidden />
            {moments.subtitle}
          </p>
          <p data-reveal className="mt-6 font-display text-[clamp(2.8rem,6vw,5.5rem)] leading-[0.9] text-bone">
            Moments <span className="text-crimson">together.</span>
          </p>
          <p data-reveal className="mt-6 max-w-md text-[15px] leading-relaxed text-mute">
            Live at the GITEX Global TechCation booth in Dubai.
          </p>
        </div>

        {/* Photo — full image, never cropped */}
        <figure data-reveal className="col-span-12 md:col-span-5 md:col-start-1 md:row-span-2 md:row-start-1">
          <div className="relative overflow-hidden border border-bone/10 bg-char">
            <Image
              src={moments.photo.src}
              alt={moments.photo.alt}
              width={1200}
              height={1600}
              sizes="(min-width:768px) 40vw, 100vw"
              className="block h-auto w-full"
            />
          </div>
        </figure>

        {/* Clips — equal row, aligned to the photo's bottom edge */}
        <div className="col-span-12 grid grid-cols-3 gap-3 md:col-span-7 md:col-start-6 md:row-start-2 md:gap-5 md:self-end md:pl-6">
          {moments.videos.map((v, i) => (
            <div key={v.src} data-reveal data-delay={i * 0.1}>
              <Clip {...v} className="aspect-[3/4]" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
