"use client";

import { TextSwap } from "@/components/common/text-swap";
import { headline, headlinePhoto } from "@/data/mocks/home";
import { useHasLoaded } from "@/stores/preload-store";

import { REVEAL } from "./hero-reveal";


/**
 * The hero headline: frame 1's words entering letter by letter out of a blur
 * (the site's heading entrance) once the preloader lifts, the run carried on
 * across the line breaks; then handing over to the photograph's words as frame
 * 3 takes the screen, and back again on the way up (`TextSwap`).
 *
 * Gated on the preloader rather than on the viewport: the headline is on
 * screen from the start, so until the preloader lifts there is nothing to see
 * it with.
 */
export interface HeroHeadlineProps {
  isPhoto: boolean;
}

export const HeroHeadline = ({ isPhoto }: HeroHeadlineProps) => {
  const hasLoaded = useHasLoaded();

  return (
    <TextSwap
      versions={[headline, headlinePhoto]}
      active={isPhoto ? 1 : 0}
      first={{ ready: hasLoaded, delay: REVEAL.headline }}
    />
  );
};
