/**
 * Home view — the Moody Designs showreel (re-skin of the GetLayers "AI Studio"
 * template). A Server Component: the fixed nav and the scroll stage are client
 * leaves; the semantic summary below is server-rendered so crawlers and screen
 * readers get the real headline, intro and project links in the HTML (the
 * stage itself mounts client-only and is decorative motion).
 */
import Link from "next/link";
import { preload } from "react-dom";

import { homeContent } from "@/data/mocks/home";
import { projects } from "@/data/projects";
import { siteConfig } from "@/lib/site";
import { IntroLoader } from "@/views/home/intro-loader";
import { SiteHeader } from "@/views/home/site-header";
import { ShowreelStage } from "@/views/home/showreel-stage";

export const HomeView = () => {
  // The portrait is the LCP element and the stage mounts after hydration, so
  // start its fetch from the server HTML.
  preload("/assets/mohamad-portrait.webp", { as: "image", fetchPriority: "high" });
  return (
    <>
      <IntroLoader />
      <SiteHeader nav={homeContent.nav} logo={homeContent.logo} cta={homeContent.headerCta} />
      <main>
        {/* Accessible, crawlable summary of the page (visually hidden — the
            showreel below presents the same content as motion). */}
        <section className="sr-only" aria-labelledby="home-title">
          <h1 id="home-title">
            {homeContent.hero.lines.join(" ")} — {siteConfig.author}, {siteConfig.role}
          </h1>
          <p>{siteConfig.description}</p>
          <h2>Selected work</h2>
          <ul>
            {projects.map((p) => (
              <li key={p.slug}>
                <Link href={`/work/${p.slug}`}>
                  {p.name} — {p.discipline}
                </Link>
                <p>{p.summary}</p>
              </li>
            ))}
          </ul>
          <Link href="/contact">{homeContent.cta.button}</Link>
        </section>
        <ShowreelStage content={homeContent} />
      </main>
    </>
  );
};
