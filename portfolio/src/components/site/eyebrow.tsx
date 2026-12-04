import type { ReactNode } from "react";

/**
 * Section kicker on every page — a heritage-style label: antique-gold rule,
 * a small lozenge ornament, then letter-spaced small caps.
 */
export const Kicker = ({ children }: { children: ReactNode }) => (
  <p className="flex items-center gap-3 text-[12px] uppercase tracking-[0.28em] text-paper/70">
    <span aria-hidden="true" className="h-px w-10 bg-accent" />
    <span aria-hidden="true" className="size-[5px] rotate-45 bg-accent" />
    {children}
  </p>
);
