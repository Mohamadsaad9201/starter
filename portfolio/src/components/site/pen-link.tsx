"use client";

import Link from "next/link";
import { useRef, type ReactNode } from "react";

import { Hover } from "@/components/animation/springs/hover";

export interface PenLinkProps {
  href: string;
  children: ReactNode;
  className?: string;
  ariaCurrent?: "page" | undefined;
}

/**
 * Herbier Blanc's "written by pen" link: on hover a hairline is drawn under
 * the word from the left (spring-driven, per the house motion rules).
 */
export const PenLink = ({ href, children, className = "", ariaCurrent }: PenLinkProps) => {
  const ref = useRef<HTMLAnchorElement>(null);
  return (
    <Link ref={ref} href={href} aria-current={ariaCurrent} className={`relative inline-block ${className}`}>
      {children}
      <Hover
        tag="span"
        trigger={ref}
        from={{ transform: "scaleX(0)" }}
        to={{ transform: "scaleX(1)" }}
        config={{ tension: 140, friction: 22 }}
        className="pointer-events-none absolute inset-x-0 bottom-[-0.15em] block h-px origin-left bg-current"
      >
        {null}
      </Hover>
    </Link>
  );
};
