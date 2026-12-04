"use client";

import type { ReactNode } from "react";
import { Inview } from "@/components/animation/springs/in-view";
import type { Tags } from "@/types/springs";

export interface RevealProps {
  children: ReactNode;
  tag?: Tags;
  className?: string;
  /** Stagger delay in ms. */
  delay?: number;
  /** Upward travel in px. */
  y?: number;
}

/**
 * Scroll-into-view entrance for the secondary pages — the showreel's signature
 * blur + rise, played once (`Inview mode="once"`), spring-driven.
 */
export const Reveal = ({ children, tag = "div", className, delay = 0, y = 28 }: RevealProps) => (
  <Inview
    tag={tag}
    mode="once"
    delayIn={delay}
    from={{ opacity: 0, filter: "blur(12px)", transform: `translateY(${y}px)` }}
    to={{ opacity: 1, filter: "blur(0px)", transform: "translateY(0px)" }}
    config={{ tension: 90, friction: 24 }}
    className={className}
  >
    {children}
  </Inview>
);
