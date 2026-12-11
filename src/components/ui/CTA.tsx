"use client";

import { useRef } from "react";
import { motion, useMotionValue, useSpring, useReducedMotion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { useSound } from "../sound/SoundProvider";

type Props = {
  children: React.ReactNode;
  onClick?: () => void;
  href?: string;
  variant?: "solid" | "ghost";
  type?: "button" | "submit";
  disabled?: boolean;
  className?: string;
};

/** Magnetic CTA with a crimson wipe fill. */
export function CTA({ children, onClick, href, variant = "solid", type = "button", disabled, className = "" }: Props) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { blip } = useSound();
  const x = useSpring(useMotionValue(0), { stiffness: 220, damping: 18, mass: 0.4 });
  const y = useSpring(useMotionValue(0), { stiffness: 220, damping: 18, mass: 0.4 });

  const onMove = (e: React.PointerEvent) => {
    if (reduce || e.pointerType !== "mouse" || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    x.set((e.clientX - (r.left + r.width / 2)) * 0.22);
    y.set((e.clientY - (r.top + r.height / 2)) * 0.3);
  };
  const reset = () => {
    x.set(0);
    y.set(0);
  };

  const base =
    "group relative inline-flex items-center gap-3 overflow-hidden px-7 py-4 text-[11px] font-medium tracking-[0.3em] uppercase transition-colors duration-500 disabled:opacity-50";
  const styles =
    variant === "solid"
      ? "bg-crimson text-bone"
      : "border border-bone/25 text-bone hover:border-crimson";

  const inner = (
    <>
      <span
        aria-hidden
        className={`absolute inset-0 origin-left scale-x-0 transition-transform duration-700 ease-(--ease-out-expo) group-hover:scale-x-100 ${variant === "solid" ? "bg-wine" : "bg-crimson"}`}
      />
      <span className="relative">{children}</span>
      <ArrowUpRight
        aria-hidden
        className="relative size-4 transition-transform duration-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:rotate-45"
        strokeWidth={1.5}
      />
    </>
  );

  const shared = {
    onPointerMove: onMove,
    onPointerLeave: reset,
    onPointerEnter: () => blip(660),
    style: { x, y },
    className: `${base} ${styles} ${className}`,
  };

  if (href) {
    return (
      <motion.a
        ref={ref as React.Ref<HTMLAnchorElement>}
        href={href}
        target={href.startsWith("http") ? "_blank" : undefined}
        rel={href.startsWith("http") ? "noreferrer" : undefined}
        onClick={() => {
          blip(990);
          onClick?.();
        }}
        {...shared}
      >
        {inner}
      </motion.a>
    );
  }
  return (
    <motion.button
      ref={ref as React.Ref<HTMLButtonElement>}
      type={type}
      disabled={disabled}
      onClick={() => {
        blip(990);
        onClick?.();
      }}
      {...shared}
    >
      {inner}
    </motion.button>
  );
}
