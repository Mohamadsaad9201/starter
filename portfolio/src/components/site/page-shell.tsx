import type { ReactNode } from "react";

import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";

/** Frame for every page other than home: the paper header, the page, the crimson footer. */
export const PageShell = ({ children }: { children: ReactNode }) => (
  <>
    <SiteHeader />
    <main className="relative z-[1] px-[var(--page-x)] pt-[clamp(120px,16vh,170px)] text-paper">{children}</main>
    <SiteFooter />
  </>
);
