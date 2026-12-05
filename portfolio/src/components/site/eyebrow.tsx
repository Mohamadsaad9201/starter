import type { ReactNode } from "react";

/** Section kicker — Herbier Blanc's tracked small caps after a short crimson rule. */
export const Kicker = ({ children }: { children: ReactNode }) => (
  <p className="caps flex items-center gap-4 text-[11px] text-paper/70">
    <span aria-hidden="true" className="h-px w-8 bg-accent" />
    {children}
  </p>
);
