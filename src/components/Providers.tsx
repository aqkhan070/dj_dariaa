"use client";

import { SoundProvider } from "./sound/SoundProvider";
import { SmoothScroll } from "./SmoothScroll";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SoundProvider>
      <SmoothScroll>{children}</SmoothScroll>
    </SoundProvider>
  );
}
