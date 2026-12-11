"use client";

import { useEffect, useRef, useState } from "react";
import { Loader2, Pause, Play } from "lucide-react";
import { SocialIcon } from "./SocialIcon";

/* Minimal typing for the official SoundCloud Widget API (w.soundcloud.com/player/api.js). */
type ScSound = { title?: string; playback_count?: number; waveform_url?: string; user?: { username?: string } };
type ScWidget = {
  bind(ev: string, cb: (e?: { currentPosition: number; relativePosition: number }) => void): void;
  play(): void;
  pause(): void;
  seekTo(ms: number): void;
  getDuration(cb: (ms: number) => void): void;
  getCurrentSound(cb: (s: ScSound | null) => void): void;
};
type ScApi = { Widget: ((el: HTMLIFrameElement) => ScWidget) & { Events: Record<string, string> } };
declare global {
  interface Window {
    SC?: ScApi;
  }
}

const API = "https://w.soundcloud.com/player/api.js";
let apiPromise: Promise<ScApi> | null = null;
function loadApi(): Promise<ScApi> {
  if (window.SC) return Promise.resolve(window.SC);
  apiPromise ??= new Promise<ScApi>((res, rej) => {
    const s = document.createElement("script");
    s.src = API;
    s.async = true;
    s.onload = () => (window.SC ? res(window.SC) : rej(new Error("SC missing")));
    s.onerror = () => {
      apiPromise = null;
      rej(new Error("SC api failed"));
    };
    document.head.appendChild(s);
  });
  return apiPromise;
}

const BARS = 96;
/** Fixed fallback shape (deterministic → identical on server and client). */
const FALLBACK = Array.from({ length: BARS }, (_, i) => 0.35 + 0.5 * Math.abs(Math.sin(i * 0.61) * Math.cos(i * 0.23)) + ((i * 7) % 5) / 40);

const fmt = (ms: number) => {
  const s = Math.max(0, Math.round(ms / 1000));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const ss = String(s % 60).padStart(2, "0");
  return h ? `${h}:${String(m).padStart(2, "0")}:${ss}` : `${m}:${ss}`;
};

type Props = { src: string; title: string; artist: string; url: string; onPlay?: () => void };

/**
 * Glass SoundCloud player. The official widget stays in the page (invisible) and is
 * driven through SoundCloud's Widget API; if the API can't load, the widget is shown instead.
 */
export function GlassSoundCloud({ src, title, artist, url, onPlay }: Props) {
  const frame = useRef<HTMLIFrameElement>(null);
  const wave = useRef<HTMLDivElement>(null);
  const timeEl = useRef<HTMLSpanElement>(null);
  const widget = useRef<ScWidget | null>(null);
  const duration = useRef(0);
  const onPlayRef = useRef(onPlay);
  const [state, setState] = useState<"loading" | "ready" | "fallback">("loading");
  const [playing, setPlaying] = useState(false);
  const [plays, setPlays] = useState<number | null>(null);
  const [dur, setDur] = useState(0);
  const [peaks, setPeaks] = useState<number[]>(FALLBACK);

  useEffect(() => {
    onPlayRef.current = onPlay;
  }, [onPlay]);

  useEffect(() => {
    let alive = true;
    const timeout = window.setTimeout(() => alive && widget.current === null && setState("fallback"), 9000);
    const setProgress = (p: number, ms: number) => {
      wave.current?.style.setProperty("--p", String(p));
      wave.current?.setAttribute("aria-valuenow", String(Math.round(p * 100)));
      if (timeEl.current) timeEl.current.textContent = fmt(ms);
    };

    loadApi()
      .then((SC) => {
        if (!alive || !frame.current) return;
        const w = SC.Widget(frame.current);
        const E = SC.Widget.Events;
        w.bind(E.READY, () => {
          if (!alive) return;
          widget.current = w;
          clearTimeout(timeout);
          setState("ready");
          w.getDuration((ms) => {
            duration.current = ms;
            setDur(ms);
          });
          w.getCurrentSound((s) => {
            if (!s) return;
            if (typeof s.playback_count === "number") setPlays(s.playback_count);
            // Real waveform when SoundCloud allows it; otherwise keep the fallback shape.
            const json = s.waveform_url?.replace(/\.png$/, ".json");
            if (json)
              fetch(json)
                .then((r) => (r.ok ? r.json() : null))
                .then((d: { samples?: number[]; height?: number } | null) => {
                  if (!alive || !d?.samples?.length) return;
                  const max = d.height || Math.max(...d.samples);
                  const step = d.samples.length / BARS;
                  setPeaks(
                    Array.from({ length: BARS }, (_, i) => {
                      const chunk = d.samples!.slice(Math.floor(i * step), Math.floor((i + 1) * step));
                      return Math.max(0.12, Math.max(...chunk) / max);
                    }),
                  );
                })
                .catch(() => {});
          });
        });
        w.bind(E.PLAY, () => {
          setPlaying(true);
          onPlayRef.current?.();
        });
        w.bind(E.PAUSE, () => setPlaying(false));
        w.bind(E.FINISH, () => {
          setPlaying(false);
          setProgress(0, 0);
        });
        w.bind(E.PLAY_PROGRESS, (e) => e && setProgress(e.relativePosition, e.currentPosition));
      })
      .catch(() => alive && setState("fallback"));

    return () => {
      alive = false;
      clearTimeout(timeout);
    };
  }, []);

  const seek = (ratio: number) => {
    const w = widget.current;
    if (!w || !duration.current) return;
    const r = Math.min(1, Math.max(0, ratio));
    w.seekTo(r * duration.current);
    wave.current?.style.setProperty("--p", String(r));
    if (timeEl.current) timeEl.current.textContent = fmt(r * duration.current);
    if (!playing) w.play();
  };
  const toggle = () => {
    const w = widget.current;
    if (!w) return;
    if (playing) w.pause();
    else w.play();
  };

  const bars = (cls: string) =>
    peaks.map((h, i) => <span key={i} className={`w-full rounded-full ${cls}`} style={{ height: `${Math.round(h * 100)}%` }} />);

  return (
    <div className="relative overflow-hidden rounded-[1.75rem] border border-white/12 bg-[linear-gradient(135deg,rgb(255_255_255/0.09),rgb(255_255_255/0.02)_45%,rgb(181_18_38/0.08))] p-5 shadow-[inset_0_1px_0_rgb(255_255_255/0.18),0_30px_80px_-30px_rgb(181_18_38/0.55)] backdrop-blur-xl md:p-7">
      {/* soft reflections */}
      <span aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/[0.07] to-transparent" />
      <span aria-hidden className="pointer-events-none absolute -top-24 -right-16 size-64 rounded-full bg-[#ff5500]/15 blur-3xl" />
      <span aria-hidden className="pointer-events-none absolute -bottom-24 -left-16 size-64 rounded-full bg-crimson/20 blur-3xl" />

      {/* Official widget: driven by the API (hidden) or shown as the fallback. */}
      <iframe
        ref={frame}
        title={`${title} — SoundCloud player`}
        src={src}
        allow="autoplay; encrypted-media"
        loading="lazy"
        tabIndex={state === "fallback" ? 0 : -1}
        aria-hidden={state !== "fallback"}
        className={
          state === "fallback"
            ? "relative block h-[166px] w-full overflow-hidden rounded-2xl"
            : "pointer-events-none absolute top-0 left-0 h-px w-px opacity-0"
        }
      />

      {state !== "fallback" && (
        <div className="relative flex items-center gap-4 md:gap-6">
          <button
            type="button"
            onClick={toggle}
            disabled={state !== "ready"}
            data-sound-stop
            aria-label={playing ? `Pause ${title}` : `Play ${title}`}
            className="group relative grid size-16 shrink-0 place-items-center rounded-full border border-white/25 bg-white/10 shadow-[inset_0_1px_0_rgb(255_255_255/0.35),0_12px_40px_-8px_rgb(181_18_38/0.8)] backdrop-blur-xl transition-[scale,background-color] duration-500 ease-(--ease-out-expo) hover:scale-105 hover:bg-crimson disabled:opacity-60 md:size-20"
          >
            <span aria-hidden className={`absolute inset-0 rounded-full bg-crimson/40 blur-xl transition-opacity ${playing ? "animate-pulse opacity-100" : "opacity-0"}`} />
            {state === "loading" ? (
              <Loader2 className="relative size-6 animate-spin text-bone" />
            ) : playing ? (
              <Pause className="relative size-6 fill-bone text-bone md:size-7" />
            ) : (
              <Play className="relative size-6 translate-x-0.5 fill-bone text-bone md:size-7" />
            )}
          </button>

          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="truncate text-[10px] tracking-[0.3em] text-bone/60 uppercase">{artist}</p>
                <p className="mt-1 truncate font-display text-2xl leading-none text-bone md:text-3xl">{title}</p>
              </div>
              <a
                href={url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex shrink-0 items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1.5 text-[9px] tracking-[0.25em] text-bone/85 uppercase backdrop-blur transition-colors hover:border-[#ff5500]/60 hover:text-bone md:text-[10px]"
              >
                <SocialIcon id="soundcloud" tone="brand" className="size-4" />
                <span className="hidden sm:inline">SoundCloud</span>
              </a>
            </div>

            {/* Waveform: click / drag-free seek, arrow keys ±10 s */}
            <div
              ref={wave}
              role="slider"
              tabIndex={state === "ready" ? 0 : -1}
              aria-label="Seek"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={0}
              onClick={(e) => {
                const r = e.currentTarget.getBoundingClientRect();
                seek((e.clientX - r.left) / r.width);
              }}
              onPointerMove={(e) => {
                const r = e.currentTarget.getBoundingClientRect();
                e.currentTarget.style.setProperty("--h", String((e.clientX - r.left) / r.width));
              }}
              onPointerLeave={(e) => e.currentTarget.style.setProperty("--h", "0")}
              onKeyDown={(e) => {
                if (!duration.current) return;
                const p = Number(wave.current?.style.getPropertyValue("--p") || 0);
                const d = 10000 / duration.current;
                if (e.key === "ArrowRight") seek(p + d);
                if (e.key === "ArrowLeft") seek(p - d);
              }}
              style={{ ["--p" as string]: 0, ["--h" as string]: 0 }}
              className="group/wave relative mt-4 h-14 cursor-pointer outline-none focus-visible:ring-1 focus-visible:ring-crimson md:h-16"
            >
              <div className="absolute inset-0 flex items-center gap-[2px] max-sm:[&>span:nth-child(2n)]:hidden">{bars("bg-white/20")}</div>
              <div aria-hidden className="absolute inset-0 flex items-center gap-[2px] max-sm:[&>span:nth-child(2n)]:hidden opacity-0 transition-opacity group-hover/wave:opacity-100 [clip-path:inset(0_calc(100%-var(--h)*100%)_0_0)]">
                {bars("bg-white/35")}
              </div>
              <div aria-hidden className="absolute inset-0 flex items-center gap-[2px] max-sm:[&>span:nth-child(2n)]:hidden [clip-path:inset(0_calc(100%-var(--p)*100%)_0_0)]">
                {bars("bg-gradient-to-t from-crimson via-[#ff3b52] to-[#ff8a3d] shadow-[0_0_10px_rgb(255_59_82/0.5)]")}
              </div>
            </div>

            <div className="mt-2 flex items-center justify-between text-[10px] tracking-[0.2em] text-bone/55 tabular-nums">
              <span ref={timeEl}>0:00</span>
              <span className="flex items-center gap-3">
                {plays != null && (
                  <span className="flex items-center gap-1">
                    <Play className="size-2.5 fill-current" /> {plays.toLocaleString()}
                  </span>
                )}
                <span>{dur ? fmt(dur) : "--:--"}</span>
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
