"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { GuideId, GuideParams } from "./rumi-guides";

const KEEP_MS = 30 * 60 * 1000;

export interface GuideRun {
  id: number;
  guide: GuideId;
  params: GuideParams;
  step: number;
  /** One of the guide's pages has been open: leaving them all from now on ends the guide. */
  arrived: boolean;
}

interface RumiGuideState {
  run: GuideRun | null;
  start: (guide: GuideId, params: GuideParams) => void;
  goTo: (step: number) => void;
  arrive: () => void;
  stop: () => void;
}

/** The guide being given. Kept for this browser tab so it goes on after signing in or reloading. */
export const useRumiGuide = create<RumiGuideState>()(
  persist(
    (set) => ({
      run: null,
      start: (guide, params) =>
        set({ run: { id: Date.now(), guide, params, step: 0, arrived: false } }),
      goTo: (step) => set((state) => ({ run: state.run && { ...state.run, step } })),
      arrive: () => set((state) => ({ run: state.run && { ...state.run, arrived: true } })),
      stop: () => set({ run: null }),
    }),
    {
      name: "heyroom:rumi-guide",
      storage: createJSONStorage(() => sessionStorage),
      partialize: ({ run }) => ({ run }),
      merge: (saved, state) => {
        const run = (saved as { run?: GuideRun | null } | undefined)?.run ?? null;
        return { ...state, run: run && Date.now() - run.id < KEEP_MS ? run : null };
      },
    },
  ),
);
