import { AtSign, Cloud, Headphones, Music2, MonitorPlay } from "lucide-react";
import { InstagramIcon } from "./InstagramIcon";

/** Neutral glyphs per platform (Lucide no longer ships brand marks). */
export function SocialIcon({ id, className = "size-4" }: { id: string; className?: string }) {
  const p = { className, strokeWidth: 1.5, "aria-hidden": true } as const;
  switch (id) {
    case "instagram":
      return <InstagramIcon className={className} />;
    case "soundcloud":
      return <Headphones {...p} />;
    case "mixcloud":
      return <Cloud {...p} />;
    case "youtube":
      return <MonitorPlay {...p} />;
    case "tiktok":
      return <Music2 {...p} />;
    case "threads":
      return <AtSign {...p} />;
    default:
      return null;
  }
}
