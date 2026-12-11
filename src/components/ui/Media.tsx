import Image from "next/image";
import { ImageOff, Film } from "lucide-react";
import type { MediaSlot } from "@/content/site";

type Props = {
  slot: MediaSlot;
  sizes: string;
  className?: string;
  priority?: boolean;
  index?: number;
};

/**
 * Renders an authentic image/video when provided, otherwise an elegant,
 * explicitly-labelled placeholder (never a generated human likeness).
 */
export function Media({ slot, sizes, className = "", priority, index }: Props) {
  if (slot.src && slot.kind === "video") {
    return (
      <video
        className={`h-full w-full object-cover ${className}`}
        src={slot.src}
        poster={slot.poster}
        muted
        loop
        playsInline
        autoPlay
        preload="none"
        aria-label={slot.alt}
      />
    );
  }
  if (slot.src) {
    return (
      <Image
        src={slot.src}
        alt={slot.alt}
        fill
        sizes={sizes}
        priority={priority}
        className={`object-cover ${className}`}
        style={slot.position ? { objectPosition: slot.position } : undefined}
      />
    );
  }
  const Icon = slot.kind === "video" ? Film : ImageOff;
  return (
    <div
      role="img"
      aria-label={`Placeholder: ${slot.placeholder}`}
      className={`ph absolute inset-0 flex flex-col justify-between p-5 ${className}`}
    >
      <div className="ph-lines absolute inset-0" />
      <div className="relative flex items-center justify-between text-[10px] tracking-[0.3em] text-mute uppercase">
        <span>{index != null ? String(index + 1).padStart(2, "0") : "—"}</span>
        <Icon className="size-3.5" strokeWidth={1.5} />
      </div>
      <div className="relative">
        <p className="font-display text-2xl leading-none tracking-wide text-bone/80">
          {slot.placeholder}
        </p>
        <p className="mt-1 text-[10px] tracking-[0.25em] text-mute uppercase">
          Placeholder · add authentic {slot.kind === "video" ? "video" : "photo"}
        </p>
      </div>
    </div>
  );
}
