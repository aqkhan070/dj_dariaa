"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { AmbientEngine } from "@/lib/audio-engine";

type SoundCtx = {
  /** Sound is enabled (default on; "off" is remembered). */
  on: boolean;
  /** Audio is actually audible right now. */
  playing: boolean;
  /** On, but the browser is still waiting for a first tap/click. */
  waiting: boolean;
  toggle: () => void;
  /** Turn sound on and start it (call inside a click/tap). */
  start: () => void;
  /** Silence the ambient bed (e.g. when a real mix starts) for this visit. */
  stop: () => void;
  /** Subtle interaction sound — no-op when not playing. */
  blip: (freq?: number) => void;
  /** Live analyser while playing, else null. */
  getAnalyser: () => AnalyserNode | null;
};

const Ctx = createContext<SoundCtx | null>(null);

/* ---- Persisted preference: on by default, "off" remembered ---- */
const KEY = "daria-sound-v2";
const subs = new Set<() => void>();
const readPref = () => {
  try {
    return localStorage.getItem(KEY) !== "off";
  } catch {
    return true;
  }
};
const writePref = (v: boolean) => {
  try {
    localStorage.setItem(KEY, v ? "on" : "off");
  } catch {}
  subs.forEach((f) => f());
};
const subscribe = (f: () => void) => {
  subs.add(f);
  return () => subs.delete(f);
};

export function SoundProvider({ children }: { children: React.ReactNode }) {
  const engine = useRef<AmbientEngine | null>(null);
  const wantRef = useRef(false);
  const [running, setRunning] = useState(false);
  const [silenced, setSilenced] = useState(false); // per-visit (real mix playing)
  const pref = useSyncExternalStore(subscribe, readPref, () => true);
  const on = pref && !silenced;
  const playing = on && running;

  const ensureEngine = useCallback(() => {
    if (engine.current) return engine.current;
    try {
      const e = new AmbientEngine();
      // Track what the browser actually allows (running vs. suspended).
      e.ctx.addEventListener("statechange", () => setRunning(e.running && wantRef.current));
      engine.current = e;
      return e;
    } catch {
      return null; // Web Audio unavailable — site keeps working silently.
    }
  }, []);

  const play = useCallback(() => {
    const e = ensureEngine();
    if (!e) return;
    wantRef.current = true;
    e.start(); // schedules + resume(); audible once the browser allows it
  }, [ensureEngine]);

  const halt = useCallback(() => {
    wantRef.current = false;
    engine.current?.stop();
  }, []);

  // 1) Try to start immediately on landing. Browsers that allow autoplay
  //    (e.g. Chrome for sites you often play media on) will play right away.
  useEffect(() => {
    if (pref) play();
    // run once on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 2) Otherwise the first click / tap / key press anywhere unlocks audio.
  useEffect(() => {
    if (!on || running) return;
    const unlock = (ev: Event) => {
      const t = ev.target as Element | null;
      if (t?.closest?.("[data-sound-toggle], [data-sound-stop]")) return;
      play();
    };
    const opts = { capture: true } as const;
    const types = ["pointerdown", "touchend", "keydown", "click"] as const;
    types.forEach((t) => window.addEventListener(t, unlock, opts));
    return () => types.forEach((t) => window.removeEventListener(t, unlock, opts));
  }, [on, running, play]);

  const toggle = useCallback(() => {
    if (playing) {
      halt();
      writePref(false);
      setSilenced(false);
    } else {
      // Off → on, or on-but-blocked → this click is the gesture that unlocks it.
      writePref(true);
      setSilenced(false);
      play();
    }
  }, [playing, halt, play]);

  const start = useCallback(() => {
    writePref(true);
    setSilenced(false);
    play();
  }, [play]);

  const stop = useCallback(() => {
    halt();
    setSilenced(true);
  }, [halt]);

  const blip = useCallback((freq?: number) => {
    if (wantRef.current && engine.current?.running) engine.current.blip(freq);
  }, []);

  const getAnalyser = useCallback(() => (playing ? engine.current?.analyser ?? null : null), [playing]);

  const value = useMemo(
    () => ({ on, playing, waiting: on && !running, toggle, start, stop, blip, getAnalyser }),
    [on, playing, running, toggle, start, stop, blip, getAnalyser],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useSound() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useSound must be used inside <SoundProvider>");
  return c;
}
