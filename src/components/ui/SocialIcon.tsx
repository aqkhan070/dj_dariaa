import { useId } from "react";
import { siInstagram, siMixcloud, siSoundcloud, siThreads, siTiktok, siWhatsapp, siYoutube } from "simple-icons";

/** Official brand marks (Simple Icons). */
const icons = {
  instagram: siInstagram,
  soundcloud: siSoundcloud,
  mixcloud: siMixcloud,
  youtube: siYoutube,
  tiktok: siTiktok,
  threads: siThreads,
  whatsapp: siWhatsapp,
} as const;

/** Official brand colours; black marks render white on the dark site. */
export const brandColor: Record<string, string> = {
  instagram: "#FF0069",
  soundcloud: "#FF5500",
  mixcloud: "#5000FF",
  youtube: "#FF0000",
  tiktok: "#FFFFFF",
  threads: "#FFFFFF",
  whatsapp: "#25D366",
};

type Props = {
  id: string;
  className?: string;
  /** "brand" = original logo colours, otherwise inherits currentColor. */
  tone?: "brand" | "current";
};

export function SocialIcon({ id, className = "size-4", tone = "current" }: Props) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const icon = icons[id as keyof typeof icons];
  if (!icon) return null;
  const gradient = tone === "brand" && id === "instagram";
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden role="img" focusable="false">
      {gradient && (
        <defs>
          <radialGradient id={`ig${uid}`} cx="30%" cy="107%" r="150%">
            <stop offset="0" stopColor="#fdf497" />
            <stop offset="0.05" stopColor="#fdf497" />
            <stop offset="0.45" stopColor="#fd5949" />
            <stop offset="0.6" stopColor="#d6249f" />
            <stop offset="0.9" stopColor="#285AEB" />
          </radialGradient>
        </defs>
      )}
      <path
        d={icon.path}
        fill={gradient ? `url(#ig${uid})` : tone === "brand" ? brandColor[id] : "currentColor"}
      />
    </svg>
  );
}
