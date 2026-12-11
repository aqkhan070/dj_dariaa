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
  /** Sound is enabled (default). Audio itself starts on the first gesture. */
  on: boolean;
  toggle: () => void;
  /** Silence the ambient bed (e.g. when a real mix starts) for this visit. */
  stop: () => void;
  /** Subtle interaction sound — no-op when not playing. */
  blip: (freq?: number) => void;
  /** Live analyser while playing, else null. */
  getAnalyser: () => AnalyserNode | null;
};

const Ctx = createContext<SoundCtx | null>(null);

/* ---- Persisted preference: on by default, "off" remembered ---- */
const KEY = "daria-sound";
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
  const playingRef = useRef(false);
  const [playing, setPlaying] = useState(false);
  const [silenced, setSilenced] = useState(false); // per-visit (real mix playing)
  const pref = useSyncExternalStore(subscribe, readPref, () => true);
  const on = pref && !silenced;

  const start = useCallback(() => {
    if (playingRef.current) return;
    try {
      // Created/resumed inside a user gesture, as browsers (esp. Safari) require.
      if (!engine.current) engine.current = new AmbientEngine();
      engine.current.start();
      playingRef.current = true;
      setPlaying(true);
    } catch {
      /* Web Audio unavailable — site keeps working silently. */
    }
  }, []);

  const halt = useCallback(() => {
    if (!playingRef.current) return;
    engine.current?.stop();
    playingRef.current = false;
    setPlaying(false);
  }, []);

  // Browsers block audio until the visitor interacts. While sound is on,
  // the first click / tap / key press anywhere starts the ambient bed.
  useEffect(() => {
    if (!on) return;
    const onGesture = (e: Event) => {
      const t = e.target as Element | null;
      if (t?.closest?.("[data-sound-toggle], [data-sound-stop]")) return;
      start();
    };
    const opts = { capture: true } as const;
    window.addEventListener("pointerdown", onGesture, opts);
    window.addEventListener("keydown", onGesture, opts);
    return () => {
      window.removeEventListener("pointerdown", onGesture, opts);
      window.removeEventListener("keydown", onGesture, opts);
    };
  }, [on, start]);

  const toggle = useCallback(() => {
    if (on) {
      halt();
      writePref(false);
      setSilenced(false);
    } else {
      writePref(true);
      setSilenced(false);
      start();
    }
  }, [on, halt, start]);

  const stop = useCallback(() => {
    halt();
    setSilenced(true);
  }, [halt]);

  const blip = useCallback((freq?: number) => {
    if (playingRef.current) engine.current?.blip(freq);
  }, []);

  const getAnalyser = useCallback(() => (playing ? engine.current?.analyser ?? null : null), [playing]);

  const value = useMemo(() => ({ on, toggle, stop, blip, getAnalyser }), [on, toggle, stop, blip, getAnalyser]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useSound() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useSound must be used inside <SoundProvider>");
  return c;
}
