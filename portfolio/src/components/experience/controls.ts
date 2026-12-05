/**
 * Live tuning controls for the Halcyon experience — a single mutable runtime
 * object the canvas and watch read every frame, plus a slider schema the
 * dev-only `DevControls` panel renders. Seeded from the static config so the
 * defaults match `src/config/journey.ts`; edit live in the browser to find good
 * values, then copy them back into the config to persist.
 *
 * 📖 Docs: obsidian/frontend/halcyon-experience.md
 */
import { WATCH_RIPPLE } from "@/config/journey";

export const liveControls = {
  rippleSx: WATCH_RIPPLE.sx,
  rippleSy: WATCH_RIPPLE.sy,
  watchRestingY: -0.41,
  watchZ: 0,
  watchFloatAmp: 0.1,
  watchFallFrom: 2.0,
  watchOpacity: 0.85,
};

export type ControlKey = keyof typeof liveControls;

export interface ControlSpec {
  key: ControlKey;
  label: string;
  min: number;
  max: number;
  step: number;
}

export const CONTROL_SPECS: ControlSpec[] = [
  { key: "rippleSx", label: "Ripple X (0–1)", min: 0, max: 1, step: 0.01 },
  { key: "rippleSy", label: "Ripple Y (0–1, up)", min: 0, max: 0.45, step: 0.005 },
  { key: "watchRestingY", label: "Watch Y", min: -1, max: 1, step: 0.01 },
  { key: "watchZ", label: "Watch Z (depth)", min: -3, max: 3, step: 0.05 },
  { key: "watchFloatAmp", label: "Float amount", min: 0, max: 0.3, step: 0.005 },
  { key: "watchFallFrom", label: "Entrance fall height", min: 0, max: 8, step: 0.1 },
  { key: "watchOpacity", label: "Watch opacity", min: 0.1, max: 1, step: 0.01 },
];
