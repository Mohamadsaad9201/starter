import Link from "next/link";

import { headerCta, siteNav } from "@/data/mocks/home";
import { siteConfig } from "@/lib/site";
import { Reveal } from "@/components/site/reveal";

/**
 * Site footer — Herbier Blanc's crimson sheet: the sign-off in serif, the
 * name in script, the nav in small caps, and the credits line (the home
 * page's pocket-watch model is CC-BY and is credited here on every page).
 */
export const SiteFooter = () => (
  <footer className="relative z-[1] mt-[8rem] bg-sign-off-panel px-[var(--page-x)] pb-10 pt-[clamp(64px,10vw,140px)] text-accent-ink">
    <div className="flex flex-wrap items-end justify-between gap-12">
      <Reveal className="max-w-[46rem]">
        <p className="caps text-[11px] text-accent-ink/75">Have a project in mind?</p>
        <Link href={headerCta.href} className="mt-6 block font-display text-[clamp(48px,7vw,116px)] leading-[0.92] tracking-[-0.02em]">
          Let’s make something <em>that lasts.</em>
        </Link>
      </Reveal>
      <nav aria-label="Footer">
        <ul className="caps flex flex-col gap-4 text-[11px]">
          {[{ label: "Home", href: "/" }, ...siteNav, headerCta].map((l) => (
            <li key={l.href}>
              <Link href={l.href} className="text-accent-ink/85">
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
    <p aria-hidden="true" className="mt-20 font-script text-[clamp(64px,11vw,180px)] leading-[1.1] text-accent-ink/90">
      {siteConfig.author}
    </p>
    <div className="caps mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-line-on-accent pt-6 text-[10px] text-accent-ink/70">
      <p>
        © {new Date().getFullYear()} {siteConfig.author} · {siteConfig.name}
      </p>
      <p>
        Pocket watch model: “Pocket Clock” by Eddyson Work,{" "}
        <a href="https://creativecommons.org/licenses/by/4.0/" rel="license noopener" target="_blank" className="underline">
          CC BY 4.0
        </a>
      </p>
      <p>Independent designer · {siteConfig.location}</p>
    </div>
  </footer>
);
