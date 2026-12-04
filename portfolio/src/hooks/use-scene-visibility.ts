"use client";

import { create } from "zustand";

import { sceneVisibility, type SceneVisibility } from "@/utils/showreel/timeline";

/**
 * Which scenes are on-screen, as a store rather than the stage's state.
 *
 * `ShowreelStage` used to hold these flags in `useState` and pass them down as
 * `active` props — so every flip re-rendered the whole stage (fourteen tiles,
 * four canvases, every card) in one frame: a 140–160 ms React render at each
 * scene boundary on PC, the roughest frame of the scroll. Each consumer now
 * subscribes to its own flag and re-renders alone when it flips.
 */
export const useSceneVisibility = create<SceneVisibility>(() => sceneVisibility(0));

/** One scene's flag — the only thing that component re-renders for. */
export const useSceneFlag = (key: keyof SceneVisibility): boolean => useSceneVisibility((s) => s[key]);

/** Called from the scroll frame; commits only when a flag flips. */
export const updateSceneVisibility = (progress: number): void => {
  const next = sceneVisibility(progress);
  const prev = useSceneVisibility.getState();
  if (next.hero !== prev.hero || next.aurora !== prev.aurora || next.sphere !== prev.sphere || next.target !== prev.target || next.portfolio !== prev.portfolio) {
    useSceneVisibility.setState(next);
  }
};
