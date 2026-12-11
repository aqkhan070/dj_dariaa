"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Menu, X } from "lucide-react";
import { nav, socials } from "@/content/site";
import { useIntroDone } from "@/lib/intro";
import { scrollToId } from "./SmoothScroll";
import { SoundToggle } from "./sound/SoundToggle";
import { useSound } from "./sound/SoundProvider";
import { SocialIcon } from "./ui/SocialIcon";

const ease = [0.16, 1, 0.3, 1] as const;

export function Nav() {
  const ready = useIntroDone();
  const reduce = useReducedMotion();
  const { blip } = useSound();
  const [active, setActive] = useState<string>("");
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);

  // Scroll state: solid background after hero, hide on scroll-down.
  useEffect(() => {
    let last = window.scrollY;
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const y = window.scrollY;
        setScrolled(y > 40);
        setHidden(y > window.innerHeight * 0.6 && y > last + 2);
        last = y;
        ticking = false;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Active section tracking.
  useEffect(() => {
    const els = nav.map((n) => document.getElementById(n.id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id);
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    els.forEach((el) => io.observe(el));
    const top = document.getElementById("top");
    const ioTop = new IntersectionObserver(([e]) => e.isIntersecting && setActive(""), { threshold: 0.5 });
    if (top) ioTop.observe(top);
    return () => {
      io.disconnect();
      ioTop.disconnect();
    };
  }, []);

  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const go = (id: string) => {
    setOpen(false);
    blip(880);
    scrollToId(id);
  };

  return (
    <>
      <motion.header
        initial={reduce ? false : { y: -30, opacity: 0 }}
        animate={ready || reduce ? { y: hidden && !open ? "-100%" : 0, opacity: 1 } : undefined}
        transition={{ duration: 0.9, ease, delay: ready && !scrolled ? 0.9 : 0 }}
        className={`fixed inset-x-0 top-0 z-50 transition-[background-color,backdrop-filter,border-color] duration-700 ${
          scrolled && !open ? "border-b border-bone/5 bg-ink/70 backdrop-blur-md" : "border-b border-transparent"
        }`}
      >
        <nav aria-label="Primary" className="flex items-center justify-between px-5 py-4 md:px-10 md:py-5">
          <button
            type="button"
            onClick={() => go("top")}
            className="font-display text-2xl leading-none tracking-[0.12em] text-bone"
            aria-label="DJ Darya — back to top"
          >
            DARYA<span className="text-crimson">.</span>
          </button>

          <ul className="hidden items-center gap-9 lg:flex">
            {nav.map((n) => (
              <li key={n.id} className="relative">
                <button
                  type="button"
                  onClick={() => go(n.id)}
                  onMouseEnter={() => blip(1200)}
                  aria-current={active === n.id ? "true" : undefined}
                  className={`group relative py-1 text-[11px] tracking-[0.32em] uppercase transition-colors duration-300 ${
                    active === n.id ? "text-bone" : "text-mute hover:text-bone"
                  }`}
                >
                  {n.label}
                  <span className="absolute -bottom-0.5 left-0 h-px w-full origin-right scale-x-0 bg-bone/40 transition-transform duration-500 group-hover:origin-left group-hover:scale-x-100" />
                  {active === n.id && (
                    <motion.span
                      layoutId="nav-active"
                      className="absolute -bottom-0.5 left-0 h-px w-full bg-crimson"
                      transition={{ duration: 0.6, ease }}
                    />
                  )}
                </button>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-5 md:gap-7">
            <SoundToggle className="hidden sm:inline-flex" />
            <button
              type="button"
              onClick={() => go("booking")}
              className="hidden border border-crimson/70 px-4 py-2 text-[10px] tracking-[0.3em] text-bone uppercase transition-colors duration-300 hover:bg-crimson md:block"
            >
              Book
            </button>
            <button
              type="button"
              onClick={() => setOpen((o) => !o)}
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? "Close menu" : "Open menu"}
              className="text-bone lg:hidden"
            >
              {open ? <X className="size-6" strokeWidth={1.25} /> : <Menu className="size-6" strokeWidth={1.25} />}
            </button>
          </div>
        </nav>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            initial={{ clipPath: "inset(0 0 100% 0)" }}
            animate={{ clipPath: "inset(0 0 0% 0)" }}
            exit={{ clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: reduce ? 0 : 0.8, ease: [0.76, 0, 0.24, 1] }}
            className="fixed inset-0 z-40 flex flex-col justify-between bg-ink px-5 pt-28 pb-10"
          >
            <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(80%_50%_at_100%_100%,rgb(112_13_27/0.45),transparent_70%)]" />
            <ul className="relative flex flex-col gap-1">
              {nav.map((n, i) => (
                <li key={n.id} className="overflow-hidden">
                  <motion.button
                    type="button"
                    onClick={() => go(n.id)}
                    initial={{ y: "110%" }}
                    animate={{ y: 0 }}
                    exit={{ y: "110%" }}
                    transition={{ duration: reduce ? 0 : 0.8, ease, delay: reduce ? 0 : 0.25 + i * 0.06 }}
                    className={`flex items-baseline gap-4 font-display text-6xl leading-[0.95] sm:text-7xl ${
                      active === n.id ? "text-crimson" : "text-bone"
                    }`}
                  >
                    <span className="font-sans text-[10px] tracking-[0.3em] text-mute">0{i + 1}</span>
                    {n.label}
                  </motion.button>
                </li>
              ))}
            </ul>
            <div className="relative flex items-center justify-between border-t border-bone/10 pt-6">
              <SoundToggle />
              <ul className="flex items-center gap-4">
                {socials.map((so) => (
                  <li key={so.id}>
                    <a href={so.href} target="_blank" rel="noreferrer" aria-label={`${so.label} — ${so.action}`} className="text-bone/70 hover:text-crimson">
                      <SocialIcon id={so.id} tone="brand" className="size-5" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
