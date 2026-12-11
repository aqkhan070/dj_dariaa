"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, X } from "lucide-react";
import { instagramPost, site, type MediaSlot } from "@/content/site";
import { gsap } from "@/lib/gsap";
import { useReveal } from "@/lib/useReveal";
import { SectionHeading } from "../ui/SectionHeading";
import { Media } from "../ui/Media";

const shapes = [
  "w-[72vw] md:w-[30vw] aspect-[4/5]",
  "w-[64vw] md:w-[26vw] aspect-square md:self-end",
  "w-[84vw] md:w-[46vw] aspect-[16/10] md:self-start md:mt-16",
  "w-[64vw] md:w-[26vw] aspect-[3/4] md:self-end",
];

export function Gallery() {
  const ref = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const pin = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState<MediaSlot | null>(null);
  useReveal(ref);

  // Desktop: pinned horizontal travel. Mobile/reduced motion: native swipe row.
  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
      const t = track.current!;
      const dist = () => t.scrollWidth - window.innerWidth;
      gsap.to(t, {
        x: () => -dist(),
        ease: "none",
        scrollTrigger: {
          trigger: pin.current,
          start: "top top",
          end: () => `+=${dist()}`,
          pin: true,
          scrub: 0.6,
          invalidateOnRefresh: true,
        },
      });
      gsap.utils.toArray<HTMLElement>("[data-g-inner]").forEach((inner) => {
        gsap.fromTo(inner, { xPercent: -8 }, {
          xPercent: 8,
          ease: "none",
          scrollTrigger: { trigger: pin.current, start: "top top", end: () => `+=${dist()}`, scrub: true },
        });
      });
    });
    return () => mm.revert();
  }, []);

  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && setOpen(null);
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [open]);

  return (
    <section ref={ref} id="gallery" aria-labelledby="gallery-h" className="relative bg-ink">
      <div className="mx-auto max-w-[1440px] px-5 pt-28 md:px-10 md:pt-44">
        <SectionHeading
          id="gallery-h"
          index="04"
          kicker="Gallery"
          lines={[<>Frames <span className="text-outline">from</span></>, <>the <span className="text-crimson">booth.</span></>]}
        />
      </div>

      <div ref={pin} className="relative flex min-h-[70vh] items-center py-16 md:h-screen md:py-0">
        <div
          ref={track}
          className="flex items-start snap-x snap-mandatory gap-5 overflow-x-auto px-5 [scrollbar-width:none] md:h-[72vh] md:snap-none md:gap-10 md:overflow-visible md:px-10"
        >
          {site.gallery.map((m, i) => (
            <figure key={i} className={`group relative shrink-0 snap-center ${shapes[i % shapes.length]}`}>
              <button
                type="button"
                disabled={!m.src}
                onClick={() => m.src && setOpen(m)}
                aria-label={m.src ? `Open ${m.alt || "image"}` : `Placeholder: ${m.placeholder}`}
                className="relative block h-full w-full overflow-hidden bg-char disabled:cursor-default"
              >
                <div data-g-inner={m.src ? "" : undefined} className={`absolute inset-y-0 ${m.src ? "-inset-x-[10%]" : "inset-x-0"}`}>
                  <div className="absolute inset-0 transition-transform duration-[1.4s] ease-(--ease-out-expo) group-hover:scale-[1.06]">
                    <Media slot={m} index={i} sizes="(min-width:768px) 45vw, 80vw" />
                  </div>
                </div>
                <span aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/70 via-transparent opacity-0 transition-opacity duration-700 group-hover:opacity-100" />
                <span aria-hidden className="absolute bottom-0 left-0 h-px w-full origin-left scale-x-0 bg-crimson transition-transform duration-700 group-hover:scale-x-100" />
              </button>
            </figure>
          ))}
          <div className="flex shrink-0 items-center pr-5 md:pr-10" aria-hidden>
            <span className="font-display text-[12vw] leading-none text-outline-red md:text-[8vw]">DXB.</span>
          </div>
        </div>
      </div>

      {/* Instagram post (official embed) */}
      <div className="mx-auto grid max-w-[1440px] grid-cols-12 items-center gap-x-6 gap-y-10 px-5 pb-28 md:px-10 md:pb-44">
        <div className="col-span-12 md:col-span-5">
          <p data-reveal className="flex items-center gap-4 text-[11px] tracking-[0.35em] text-mute uppercase">
            <span className="text-crimson">IG</span>
            <span className="h-px w-10 bg-bone/20" aria-hidden />
            On Instagram
          </p>
          <p data-reveal className="mt-6 font-display text-[clamp(2.8rem,6vw,5.5rem)] leading-[0.9] text-bone">
            Moments <span className="text-crimson">together.</span>
          </p>
          <a
            data-reveal
            href={instagramPost}
            target="_blank"
            rel="noreferrer"
            className="group mt-8 inline-flex items-center gap-3 text-[11px] tracking-[0.3em] text-bone uppercase"
          >
            <span className="border-b border-crimson pb-1">View post on Instagram</span>
            <ArrowUpRight className="size-4 transition-transform group-hover:rotate-45" strokeWidth={1.5} />
          </a>
        </div>
        <div data-reveal className="col-span-12 flex justify-center md:col-span-6 md:col-start-7">
          <iframe
            title="DJ Darya — Instagram post"
            src={`${instagramPost}embed/captioned/`}
            loading="lazy"
            allowTransparency
            scrolling="no"
            className="h-[680px] w-full max-w-[420px] overflow-hidden rounded-sm border border-bone/10 bg-bone"
          />
        </div>
      </div>

      <AnimatePresence>
        {open?.src && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={open.alt}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[70] grid place-items-center bg-ink/95 p-5 backdrop-blur"
            onClick={() => setOpen(null)}
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              className="relative h-[80vh] w-full max-w-6xl"
            >
              {open.kind === "video" ? (
                <video src={open.src} controls autoPlay playsInline className="h-full w-full object-contain" />
              ) : (
                <Image src={open.src} alt={open.alt} fill sizes="90vw" className="object-contain" />
              )}
            </motion.div>
            <button
              type="button"
              aria-label="Close"
              onClick={() => setOpen(null)}
              className="absolute top-5 right-5 text-bone hover:text-crimson"
            >
              <X className="size-7" strokeWidth={1.25} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
