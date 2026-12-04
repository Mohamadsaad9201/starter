// 📖 Docs: obsidian/frontend/components/common.md
"use client";

import { create } from "zustand";

import { useRobot } from "@/components/common/robot-view";

interface PreloadStore {
  /**
   * True once every asset the gate waits on has landed — the moment the gate
   * starts to lift, not the moment it finishes leaving.
   *
   * The hero's entrance hangs off this. It cannot hang off mount: the gate
   * covers the page while eleven photographs decode, and a reveal that ran
   * there would already be over by the time anyone saw it.
   */
  hasLoaded: boolean;
  setLoaded: () => void;
}

export const usePreloadStore = create<PreloadStore>((set) => ({
  hasLoaded: false,
  setLoaded: () => set({ hasLoaded: true }),
}));

/**
 * True once the preloader has begun to lift — and always on the robot form,
 * which has no preloader: its served HTML is the page at rest (D-016).
 */
export const useHasLoaded = (): boolean => {
  const robot = useRobot();
  const hasLoaded = usePreloadStore((state) => state.hasLoaded);
  return robot || hasLoaded;
};
