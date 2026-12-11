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
    <figure className={`group relative overflow-hidden bg-char ${className}`}>
      <video
        ref={ref}
        src={src}
        poster={poster}
        muted
        loop
        playsInline
        preload="none"
        aria-label={label}
        className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1.6s] ease-(--ease-out-expo) group-hover:scale-105"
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
  const [v1, v2, v3] = moments.videos;
  return (
    <div className="mx-auto max-w-[1440px] px-5 pb-28 md:px-10 md:pb-44">
      <div className="grid grid-cols-12 items-end gap-x-6 gap-y-8">
        <div className="col-span-12 md:col-span-5">
          <p data-reveal className="flex items-center gap-4 text-[11px] tracking-[0.35em] text-mute uppercase">
            <span className="text-crimson">{moments.title}</span>
            <span className="h-px w-10 bg-bone/20" aria-hidden />
            {moments.subtitle}
          </p>
          <p data-reveal className="mt-6 font-display text-[clamp(2.8rem,6vw,5.5rem)] leading-[0.9] text-bone">
            Moments <span className="text-crimson">together.</span>
          </p>
        </div>
      </div>

      <div className="mt-12 grid grid-cols-12 gap-3 md:mt-16 md:gap-6">
        {/* Photo — large */}
        <figure className="col-span-12 md:col-span-5">
          <div data-reveal-img className="group relative aspect-[3/4] overflow-hidden bg-char">
            <div className="absolute inset-0 transition-transform duration-[1.6s] ease-(--ease-out-expo) group-hover:scale-105">
              <Image
                src={moments.photo.src}
                alt={moments.photo.alt}
                fill
                sizes="(min-width:768px) 40vw, 100vw"
                className="object-cover object-[50%_40%]"
              />
            </div>
          </div>
        </figure>

        {/* Clips — staggered vertical cards */}
        <div className="col-span-12 grid grid-cols-3 gap-3 md:col-span-7 md:gap-6">
          <div data-reveal className="md:mt-24">
            <Clip {...v1} className="aspect-[3/4]" />
          </div>
          <div data-reveal data-delay="0.1" className="md:mt-8">
            <Clip {...v2} className="aspect-[3/4]" />
          </div>
          <div data-reveal data-delay="0.2" className="md:mt-40">
            <Clip {...v3} className="aspect-[3/4]" />
          </div>
        </div>
      </div>
    </div>
  );
}
