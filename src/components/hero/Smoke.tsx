"use client";

import { useEffect, useRef } from "react";

/**
 * Low-cost atmospheric haze: a handful of large pre-rendered soft sprites
 * drifting slowly, tinted crimson/wine, composited with "screen".
 */
export function Smoke({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const sprite = (rgb: string) => {
      const s = document.createElement("canvas");
      s.width = s.height = 256;
      const g = s.getContext("2d")!;
      const grd = g.createRadialGradient(128, 128, 0, 128, 128, 128);
      grd.addColorStop(0, `rgba(${rgb},0.55)`);
      grd.addColorStop(0.45, `rgba(${rgb},0.18)`);
      grd.addColorStop(1, `rgba(${rgb},0)`);
      g.fillStyle = grd;
      g.fillRect(0, 0, 256, 256);
      return s;
    };
    const sprites = [sprite("181,18,38"), sprite("112,13,27"), sprite("60,60,60")];

    let w = 0;
    let h = 0;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const N = w < 768 ? 9 : 16;
    const puffs = Array.from({ length: N }, (_, i) => ({
      x: Math.random(),
      y: 0.45 + Math.random() * 0.6,
      r: 0.35 + Math.random() * 0.5,
      vx: (Math.random() - 0.5) * 0.012,
      vy: -0.004 - Math.random() * 0.006,
      a: 0.25 + Math.random() * 0.45,
      s: sprites[i % sprites.length],
      p: Math.random() * Math.PI * 2,
    }));

    let raf = 0;
    let visible = true;
    let last = performance.now();
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !raf && !reduced) {
        last = performance.now();
        raf = requestAnimationFrame(draw);
      }
    });
    io.observe(canvas);

    function draw(now: number) {
      raf = 0;
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      ctx!.clearRect(0, 0, w, h);
      ctx!.globalCompositeOperation = "screen";
      const base = Math.max(w, h);
      for (const p of puffs) {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.p += dt * 0.25;
        if (p.y < -0.3) p.y = 1.3;
        if (p.x < -0.4) p.x = 1.4;
        if (p.x > 1.4) p.x = -0.4;
        const size = base * p.r * (1 + Math.sin(p.p) * 0.08);
        ctx!.globalAlpha = p.a * (0.75 + Math.sin(p.p * 1.3) * 0.25);
        ctx!.drawImage(p.s, p.x * w - size / 2, p.y * h - size / 2, size, size);
      }
      ctx!.globalAlpha = 1;
      if (visible && !reduced) raf = requestAnimationFrame(draw);
    }
    raf = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
    };
  }, []);

  return <canvas ref={ref} aria-hidden className={`pointer-events-none ${className}`} />;
}
