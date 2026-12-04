import Image from "next/image";
import Link from "next/link";

import { Kicker } from "@/components/site/eyebrow";
import { PageShell } from "@/components/site/page-shell";
import { Reveal } from "@/components/site/reveal";
import { TextReveal } from "@/components/ui/text-reveal";
import { aboutContent } from "@/data/mocks/about";

/** /about — the designer: portrait on a gold field, bio, disciplines, CTA. */
export const AboutView = () => {
  const c = aboutContent;
  return (
    <PageShell>
      <section className="grid grid-cols-[1fr_1.1fr] items-end gap-[clamp(32px,5vw,96px)] max-md:grid-cols-1">
        <Reveal className="relative">
          <figure className="relative aspect-[4/5] overflow-hidden rounded-panel bg-card-violet ring-1 ring-line">
            <Image
              src="/assets/mohamad-portrait.webp"
              alt="Portrait of Mohamad “Moody” Saad"
              fill
              priority
              sizes="(max-width: 768px) 92vw, 44vw"
              className="object-contain object-bottom"
            />
            <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1/3 bg-hero-floor" />
            <figcaption className="absolute bottom-5 left-5 rounded-btn border border-glass-border bg-glass-dark px-4 py-2 text-[13px] text-paper backdrop-blur-md">
              {c.caption}
            </figcaption>
          </figure>
        </Reveal>

        <div className="pb-4">
          <Kicker>{c.kicker}</Kicker>
          <TextReveal tag="h1" className="mt-6 font-display text-[clamp(56px,8.4vw,140px)] font-normal leading-[0.88] tracking-[-0.04em]">
            {c.title}
          </TextReveal>
          <Reveal delay={150} className="mt-10 flex max-w-[34rem] flex-col gap-5 text-[clamp(17px,1.35vw,20px)] leading-relaxed text-paper/85">
            {c.bio.map((para) => (
              <p key={para}>{para}</p>
            ))}
          </Reveal>
          <Reveal delay={250} className="mt-10 flex flex-wrap items-center gap-4">
            <Link href="/contact" className="inline-flex items-center gap-3 rounded-btn bg-accent px-7 py-3.5 text-[13px] font-semibold uppercase leading-none tracking-[0.16em] text-accent-ink">
              Start a project <span aria-hidden="true">→</span>
            </Link>
            <Link href="/work" className="border-b border-line-strong pb-1 text-[15px] text-paper/80">
              See the work
            </Link>
          </Reveal>
        </div>
      </section>

      <section aria-labelledby="disciplines" className="mt-32">
        <Kicker>What I do</Kicker>
        <h2 id="disciplines" className="sr-only">
          Disciplines
        </h2>
        <ol className="mt-8 border-t border-line">
          {c.disciplines.map((d, i) => (
            <li key={d.name}>
              <Reveal delay={i * 60} className="grid grid-cols-[5rem_1fr_1.2fr] items-baseline gap-6 border-b border-line py-8 max-md:grid-cols-[3rem_1fr]">
                <span className="font-display text-[18px] text-accent">{String(i + 1).padStart(2, "0")}</span>
                <span className="font-display text-[clamp(32px,4vw,64px)] leading-none tracking-[-0.02em]">{d.name}</span>
                <span className="text-[16px] leading-relaxed text-muted max-md:col-start-2">{d.text}</span>
              </Reveal>
            </li>
          ))}
        </ol>
      </section>
    </PageShell>
  );
};
