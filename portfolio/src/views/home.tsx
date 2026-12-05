/**
 * Home view — "Halcyon × Herbier Blanc". The page opens on the Halcyon flight
 * (sea, gold pocket watch, four story beats — a client leaf), then hands over
 * to Herbier Blanc's paper page: intro, selected work, a crimson note, the
 * practice and the crimson footer. A Server Component: only the flight and
 * the small motion leaves are client code, so all copy and project links are
 * in the served HTML.
 */
import Image from "next/image";
import Link from "next/link";

import { HalcyonExperience } from "@/components/experience/halcyon-experience";
import { Kicker } from "@/components/site/eyebrow";
import { PenLink } from "@/components/site/pen-link";
import { Reveal } from "@/components/site/reveal";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { homeContent } from "@/data/mocks/home";
import { featuredProjects, projectMeta } from "@/data/projects";
import { siteConfig } from "@/lib/site";

export const HomeView = () => {
  const { intro, work, note, practice } = homeContent;
  return (
    <>
      <SiteHeader />
      <main>
        <HalcyonExperience />

        {/* The paper page slides up over the (now still) sea. */}
        <div className="relative z-20 bg-background text-paper">
          <section aria-labelledby="home-title" className="px-[var(--page-x)] pb-[clamp(80px,12vw,180px)] pt-[clamp(96px,14vw,200px)]">
            <Reveal>
              <Kicker>{intro.kicker}</Kicker>
            </Reveal>
            <h1 id="home-title" className="mt-10 max-w-[18ch] font-display text-[clamp(48px,7.4vw,124px)] font-normal leading-[0.95] tracking-[-0.02em]">
              <Reveal tag="span" className="block">
                {intro.lead}
              </Reveal>
              <Reveal tag="span" delay={160} className="block italic text-accent">
                {intro.leadEmphasis}
              </Reveal>
            </h1>
            <div className="mt-14 grid grid-cols-[1fr_auto] items-end gap-10 max-md:grid-cols-1">
              <Reveal delay={260} className="max-w-[34rem] text-[clamp(19px,1.5vw,23px)] leading-[1.45] text-paper/85">
                <p>{intro.body}</p>
              </Reveal>
              <Reveal delay={340} className="caps flex gap-10 text-[11px]">
                {intro.links.map((l) => (
                  <PenLink key={l.href} href={l.href}>
                    {l.label} →
                  </PenLink>
                ))}
              </Reveal>
            </div>
            <p className="sr-only">
              {siteConfig.author}, {siteConfig.role}. {siteConfig.description}
            </p>
          </section>

          <section aria-labelledby="work-title" className="border-t border-line px-[var(--page-x)] py-[clamp(72px,10vw,150px)]">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <div>
                <Kicker>{work.kicker}</Kicker>
                <h2 id="work-title" className="mt-6 font-display text-[clamp(40px,5vw,80px)] font-normal leading-none tracking-[-0.02em]">
                  {work.heading}
                </h2>
              </div>
              <PenLink href={work.all.href} className="caps text-[11px] text-accent">
                {work.all.label} →
              </PenLink>
            </div>

            <ol className="mt-16 grid grid-cols-2 gap-x-[clamp(24px,4vw,64px)] gap-y-[clamp(56px,7vw,110px)] max-sm:grid-cols-1">
              {featuredProjects.map((p, i) => {
                const cover = p.images[0];
                return (
                  <li key={p.slug} className={i % 2 === 1 ? "sm:mt-[clamp(48px,8vw,140px)]" : undefined}>
                    <Reveal delay={60 * (i % 2)}>
                      <Link href={`/work/${p.slug}`} className="group block">
                        <span className="relative block aspect-[4/5] overflow-hidden bg-surface">
                          <Image src={cover.src} alt={cover.alt} fill sizes="(max-width: 640px) 92vw, 44vw" className="object-cover" />
                        </span>
                        <span className="mt-6 flex items-baseline justify-between gap-6">
                          <span className="font-display text-[clamp(28px,2.6vw,42px)] leading-none tracking-[-0.01em]">{p.name}</span>
                          <span className="caps shrink-0 text-[10px] text-muted">{String(i + 1).padStart(2, "0")}</span>
                        </span>
                        <span className="caps mt-3 block text-[10px] text-muted">{projectMeta(p)}</span>
                      </Link>
                    </Reveal>
                  </li>
                );
              })}
            </ol>
          </section>

          <section aria-labelledby="note-title" className="bg-sheet px-[var(--page-x)] py-[clamp(96px,14vw,220px)] text-accent-ink">
            <h2 id="note-title" className="caps flex items-center gap-4 text-[11px] text-accent-ink/75">
              <span aria-hidden="true" className="h-px w-8 bg-accent-ink/60" />
              {note.kicker}
            </h2>
            <Reveal tag="blockquote" className="mt-12 max-w-[22ch] font-display text-[clamp(36px,5vw,84px)] italic leading-[1.05] tracking-[-0.01em]">
              <p>“{note.quote}”</p>
            </Reveal>
            <p aria-hidden="true" className="mt-12 font-script text-[clamp(48px,6vw,96px)] leading-none text-accent-ink/90">
              {siteConfig.author}
            </p>
          </section>

          <section aria-labelledby="practice-title" className="px-[var(--page-x)] pt-[clamp(72px,10vw,150px)]">
            <Kicker>{practice.kicker}</Kicker>
            <h2 id="practice-title" className="mt-6 font-display text-[clamp(40px,5vw,80px)] font-normal leading-none tracking-[-0.02em]">
              {practice.heading}
            </h2>
            <ul className="mt-14 grid grid-cols-4 border-t border-line max-lg:grid-cols-2 max-sm:grid-cols-1">
              {practice.items.map((item, i) => (
                <li key={item.title} className="border-b border-line py-10 pr-8 lg:[&:not(:first-child)]:border-l lg:[&:not(:first-child)]:pl-8">
                  <Reveal delay={80 * i}>
                    <h3 className="font-display text-[34px] leading-none">
                      <Link href={item.href}>{item.title}</Link>
                    </h3>
                    <p className="mt-4 max-w-[22rem] text-[18px] leading-[1.45] text-muted">{item.body}</p>
                  </Reveal>
                </li>
              ))}
            </ul>
          </section>

          <SiteFooter />
        </div>
      </main>
    </>
  );
};
