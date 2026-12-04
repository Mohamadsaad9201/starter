import type { ReactNode } from "react";

import { headerCta, homeContent, siteNav } from "@/data/mocks/home";
import { Ambient } from "@/components/site/ambient";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/views/home/site-header";

/**
 * Frame for every page other than the showreel: the same floating header (shown
 * at once — no intro loader here), the gold aurora, the content and the footer.
 */
export const PageShell = ({ children }: { children: ReactNode }) => (
  <>
    <SiteHeader nav={siteNav} logo={homeContent.logo} cta={headerCta} gated={false} />
    <Ambient />
    <main className="relative z-[1] px-[var(--page-x)] pt-[clamp(120px,16vh,170px)] text-paper">{children}</main>
    <SiteFooter />
  </>
);
