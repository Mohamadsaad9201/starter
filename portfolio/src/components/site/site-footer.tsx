import Link from "next/link";

import { headerCta, siteNav } from "@/data/mocks/home";
import { siteConfig } from "@/lib/site";
import { Reveal } from "@/components/site/reveal";

/**
 * Site footer — an oversized wordmark sign-off, the nav, and the one gold CTA.
 * Shared by every secondary page (the home page ends on its own CTA block).
 */
export const SiteFooter = () => (
  <footer className="relative z-[1] mt-[8rem] border-t border-line px-[var(--page-x)] pb-10 pt-16 text-paper">
    <div className="flex flex-wrap items-end justify-between gap-10">
      <Reveal className="max-w-[40rem]">
        <p className="text-[13px] uppercase tracking-[0.22em] text-muted">Have a project in mind?</p>
        <Link href={headerCta.href} className="mt-4 block font-display text-[clamp(44px,6.4vw,104px)] leading-[0.92] tracking-[-0.03em]">
          Let’s make it <em className="text-accent-soft">unforgettable.</em>
        </Link>
      </Reveal>
      <nav aria-label="Footer" className="flex gap-16 text-[15px]">
        <ul className="flex flex-col gap-3">
          {siteNav.map((l) => (
            <li key={l.href}>
              <Link href={l.href} className="text-paper/75">
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
        <ul className="flex flex-col gap-3">
          <li>
            <Link href="/" className="text-paper/75">
              Showreel
            </Link>
          </li>
          <li>
            <Link href={headerCta.href} className="text-accent">
              {headerCta.label} →
            </Link>
          </li>
        </ul>
      </nav>
    </div>
    <div className="mt-16 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6 text-[13px] text-muted">
      <p>
        © {new Date().getFullYear()} {siteConfig.author} · {siteConfig.name}
      </p>
      <p>Independent designer · {siteConfig.location}</p>
    </div>
  </footer>
);
