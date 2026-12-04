import { HeroMotion } from "./hero-motion";
import { HeroStage } from "./hero-stage";

/**
 * Hero — the three Figma frames as one continuous, scroll-driven sequence.
 *
 * `HeroMotion` owns the pin and publishes progress; `HeroStage` is everything
 * that stays on screen while it runs. Laid out against a 1440x800 design frame
 * scaled by `--raw-unit-design`, so it holds its proportions from 1440 upward.
 */
export const HeroSection = () => (
  <HeroMotion>
    <HeroStage />
  </HeroMotion>
);
