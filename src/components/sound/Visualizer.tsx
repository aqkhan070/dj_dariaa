"use client";

import { useEffect, useRef } from "react";
import { useSound } from "./SoundProvider";

type Props = {
  bars?: number;
  className?: string;
  /** "bars" = mirrored equaliser, "line" = thin waveform */
  variant?: "bars" | "line";
  /** Idle animation amplitude when sound is off (0–1). */
  idle?: number;
  /** Mirror the spectrum from the centre (bass in the middle). */
  mirror?: boolean;
};

/**
 * Canvas audio visualiser. Reads real frequency data while the ambient
 * engine is playing, otherwise breathes with a gentle synthetic motion.
 * Pauses when off-screen; static under prefers-reduced-motion.
 */
export function Visualizer({ bars = 48, className, variant = "bars", idle = 0.35, mirror = false }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const { getAnalyser } = useSound();
  const analyserRef = useRef(getAnalyser);
  useEffect(() => {
    analyserRef.current = getAnalyser;
  }, [getAnalyser]);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let raf = 0;
    let visible = true;
    let w = 0;
    let h = 0;
    const smooth = new Float32Array(bars);
    let data: Uint8Array<ArrayBuffer> | null = null;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !raf) raf = requestAnimationFrame(draw);
    });
    io.observe(canvas);

    function levels(t: number) {
      const a = analyserRef.current();
      if (a) {
        if (!data || data.length !== a.frequencyBinCount) data = new Uint8Array(a.frequencyBinCount);
        a.getByteFrequencyData(data);
        const usable = Math.floor(data.length * (mirror ? 0.45 : 0.7));
        for (let i = 0; i < bars; i++) {
          const pos = mirror ? Math.abs(i - (bars - 1) / 2) / (bars / 2) : i / bars;
          const v = data[Math.floor(pos * usable)] / 255;
          smooth[i] += (v - smooth[i]) * 0.35;
        }
      } else {
        for (let i = 0; i < bars; i++) {
          const x = i / bars;
          const v =
            idle *
            (0.35 +
              0.3 * Math.sin(t * 1.3 + x * 9) +
              0.2 * Math.sin(t * 2.1 - x * 17) +
              0.15 * Math.sin(t * 0.7 + x * 3)) *
            (1 - Math.abs(x - 0.5) * 1.1);
          smooth[i] += (Math.max(0.04, v) - smooth[i]) * 0.08;
        }
      }
    }

    function draw(now: number) {
      raf = 0;
      const t = now / 1000;
      levels(reduced ? 0 : t);
      ctx!.clearRect(0, 0, w, h);

      if (variant === "bars") {
        const gap = 3;
        const bw = Math.max(1, (w - gap * (bars - 1)) / bars);
        for (let i = 0; i < bars; i++) {
          const v = smooth[i];
          const bh = Math.max(2, v * h);
          const x = i * (bw + gap);
          const y = (h - bh) / 2;
          const g = ctx!.createLinearGradient(0, y, 0, y + bh);
          g.addColorStop(0, "rgba(181,18,38,0.15)");
          g.addColorStop(0.5, v > 0.55 ? "#f5f5f5" : "#b51226");
          g.addColorStop(1, "rgba(181,18,38,0.15)");
          ctx!.fillStyle = g;
          ctx!.fillRect(x, y, bw, bh);
        }
      } else {
        ctx!.beginPath();
        for (let i = 0; i < bars; i++) {
          const x = (i / (bars - 1)) * w;
          const y = h / 2 + (i % 2 ? -1 : 1) * smooth[i] * h * 0.45;
          if (i === 0) ctx!.moveTo(x, y);
          else ctx!.lineTo(x, y);
        }
        ctx!.strokeStyle = "#b51226";
        ctx!.lineWidth = 1.25;
        ctx!.stroke();
      }

      if (visible && !reduced) raf = requestAnimationFrame(draw);
    }
    raf = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
    };
  }, [bars, variant, idle, mirror]);

  return <canvas ref={ref} aria-hidden className={className} />;
}
