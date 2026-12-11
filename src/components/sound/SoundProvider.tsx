"use client";

import { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";
import { AmbientEngine } from "@/lib/audio-engine";

type SoundCtx = {
  on: boolean;
  toggle: () => void;
  stop: () => void;
  /** Subtle interaction sound — no-op when sound is off. */
  blip: (freq?: number) => void;
  /** Live analyser while playing, else null. */
  getAnalyser: () => AnalyserNode | null;
};

const Ctx = createContext<SoundCtx | null>(null);

export function SoundProvider({ children }: { children: React.ReactNode }) {
  const engine = useRef<AmbientEngine | null>(null);
  const [on, setOn] = useState(false);

  // The engine is constructed inside the user's click (Safari requires the
  // AudioContext to be created/resumed in the gesture), so nothing plays
  // without explicit interaction.
  const toggle = useCallback(() => {
    if (on) {
      engine.current?.stop();
      setOn(false);
      return;
    }
    try {
      if (!engine.current) engine.current = new AmbientEngine();
      // Don't block the UI on resume(): it can stay pending on some devices.
      engine.current.start();
      setOn(true);
    } catch {
      setOn(false); // Web Audio unavailable — site keeps working silently.
    }
  }, [on]);

  const stop = useCallback(() => {
    if (!on) return;
    engine.current?.stop();
    setOn(false);
  }, [on]);

  const blip = useCallback(
    (freq?: number) => {
      if (on) engine.current?.blip(freq);
    },
    [on],
  );

  const getAnalyser = useCallback(() => (on ? engine.current?.analyser ?? null : null), [on]);

  const value = useMemo(
    () => ({ on, toggle, stop, blip, getAnalyser }),
    [on, toggle, stop, blip, getAnalyser],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useSound() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useSound must be used inside <SoundProvider>");
  return c;
}
