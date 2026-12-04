import type { ReactNode } from "react";

/** Small uppercase label with the gold rule — section kicker on every page. */
export const Kicker = ({ children }: { children: ReactNode }) => (
  <p className="flex items-center gap-3 text-[12px] uppercase tracking-[0.24em] text-paper/70">
    <span aria-hidden="true" className="h-px w-10 bg-accent" />
    {children}
  </p>
);
