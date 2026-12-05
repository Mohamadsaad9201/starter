"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { animated, useSpring } from "@react-spring/web";

import { headerCta, siteNav } from "@/data/mocks/home";
import { siteConfig } from "@/lib/site";
import { PenLink } from "@/components/site/pen-link";

/**
 * The fixed header on every page: a frosted paper strip (readable over the
 * Halcyon sea and over the page), the name in script on the left, the nav in
 * tracked small caps, and one "Start a project" link. On phones the links
 * fold into a paper menu panel (spring-driven).
 */
export const SiteHeader = () => {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const menu = useSpring({ opacity: open ? 1 : 0, y: open ? 0 : -8, config: { tension: 260, friction: 26 } });

  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-header-rule bg-header-sheet backdrop-blur-xl">
      <div className="flex h-16 items-center justify-between gap-6 px-[var(--page-x)]">
        <Link href="/" aria-label={`${siteConfig.author} — home`} className="font-script text-[30px] leading-none text-paper">
          {siteConfig.author}
        </Link>

        <nav aria-label="Primary" className="max-md:hidden">
          <ul className="caps flex items-center gap-9 text-[11px] text-paper/80">
            {siteNav.map((l) => (
              <li key={l.href}>
                <PenLink href={l.href} ariaCurrent={pathname === l.href ? "page" : undefined}>
                  {l.label}
                </PenLink>
              </li>
            ))}
          </ul>
        </nav>

        <PenLink href={headerCta.href} className="caps text-[11px] text-accent max-md:hidden">
          {headerCta.label} →
        </PenLink>

        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="site-menu"
          className="caps text-[11px] text-paper md:hidden"
        >
          {open ? "Close" : "Menu"}
        </button>
      </div>

      <animated.nav
        id="site-menu"
        aria-label="Menu"
        style={{ opacity: menu.opacity, transform: menu.y.to((y) => `translateY(${y}px)`), pointerEvents: open ? "auto" : "none" }}
        className="absolute inset-x-0 top-16 border-b border-header-rule bg-background px-[var(--page-x)] py-8 md:hidden"
        hidden={!open}
      >
        <ul className="flex flex-col gap-4 font-display text-[40px] leading-none">
          {[...siteNav, headerCta].map((l) => (
            <li key={l.href}>
              <Link href={l.href} onClick={() => setOpen(false)}>
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
      </animated.nav>
    </header>
  );
};
