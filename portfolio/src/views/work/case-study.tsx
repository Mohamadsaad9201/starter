import Image from "next/image";
import Link from "next/link";

import { Kicker } from "@/components/site/eyebrow";
import { PageShell } from "@/components/site/page-shell";
import { Reveal } from "@/components/site/reveal";
import { TextReveal } from "@/components/ui/text-reveal";
import { nextProject, type Project } from "@/data/projects";

/**
 * /work/[slug] — one project: headline + summary, a facts ledger, the looping
 * showreel clip, the image gallery, and a full-bleed "next project" hand-off.
 */
export const CaseStudyView = ({ project }: { project: Project }) => {
  const next = nextProject(project.slug);
  const [cover, ...gallery] = project.images;
  const facts = [
    { label: "Client", value: project.client },
    { label: "Role", value: project.role },
    { label: "Discipline", value: project.discipline },
    { label: "Year", value: project.year },
  ];

  return (
    <PageShell>
      <article>
        <Link href="/work" className="inline-flex items-center gap-2 text-[14px] text-paper/70">
          <span aria-hidden="true">←</span> All work
        </Link>

        <header className="mt-10 grid grid-cols-[1.3fr_1fr] items-end gap-12 max-md:grid-cols-1">
          <div>
            <Kicker>
              {project.discipline} · {project.year}
            </Kicker>
            <TextReveal tag="h1" className="mt-6 font-display text-[clamp(56px,9vw,152px)] font-normal leading-[0.88] tracking-[-0.04em]">
              {project.name}
            </TextReveal>
          </div>
          <Reveal delay={150} className="flex flex-col gap-6">
            <p className="text-[clamp(17px,1.4vw,21px)] leading-relaxed text-paper/85">{project.summary}</p>
            {project.url && (
              <a
                href={project.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-fit items-center gap-3 rounded-btn bg-accent px-6 py-3.5 text-[15px] font-medium leading-none text-accent-ink"
              >
                Visit the live site <span aria-hidden="true">↗</span>
              </a>
            )}
          </Reveal>
        </header>

        <Reveal delay={100}>
          <dl className="mt-16 grid grid-cols-4 border-y border-line max-md:grid-cols-2">
            {facts.map((f) => (
              <div key={f.label} className="border-line py-6 pr-6 [&:not(:first-child)]:border-l [&:not(:first-child)]:pl-6 max-md:[&:nth-child(3)]:border-l-0 max-md:[&:nth-child(3)]:pl-0">
                <dt className="text-[12px] uppercase tracking-[0.2em] text-muted">{f.label}</dt>
                <dd className="mt-2 text-[16px] text-paper">{f.value}</dd>
              </div>
            ))}
          </dl>
        </Reveal>

        <Reveal className="mt-16">
          <figure className="relative overflow-hidden rounded-panel bg-surface ring-1 ring-line">
            <video
              className="block aspect-video w-full object-cover"
              src={project.video}
              poster={cover.src}
              autoPlay
              loop
              muted
              playsInline
              preload="metadata"
              aria-label={`${project.name} — project clip`}
            />
          </figure>
        </Reveal>

        <ul className="mt-8 grid grid-cols-2 gap-8 max-sm:grid-cols-1">
          {[cover, ...gallery].map((img, i) => (
            <li key={img.src} className={project.images.length % 2 === 1 && i === 0 ? "col-span-2 max-sm:col-span-1" : undefined}>
              <Reveal delay={i % 2 ? 120 : 0}>
                <figure>
                  <span className="relative block overflow-hidden rounded-panel bg-surface ring-1 ring-line" style={{ aspectRatio: `${img.width} / ${img.height}` }}>
                    <Image src={img.src} alt={img.alt} fill sizes="(max-width: 640px) 92vw, 46vw" className="object-cover" />
                  </span>
                  <figcaption className="mt-3 text-[13px] text-muted">{img.alt}</figcaption>
                </figure>
              </Reveal>
            </li>
          ))}
        </ul>
      </article>

      <Reveal className="mt-28">
        <Link href={`/work/${next.slug}`} className="group relative block overflow-hidden rounded-panel ring-1 ring-line">
          <span className="relative block aspect-[16/6] max-sm:aspect-[4/3]">
            <Image src={next.images[0].src} alt="" fill sizes="92vw" className="object-cover opacity-60" />
            <span aria-hidden="true" className="absolute inset-0 bg-pf-scrim" />
          </span>
          <span className="absolute inset-0 flex flex-col justify-end p-[clamp(20px,4vw,56px)]">
            <span className="text-[12px] uppercase tracking-[0.24em] text-paper/70">Next project</span>
            <span className="mt-3 flex items-end justify-between gap-6">
              <span className="font-display text-[clamp(44px,7vw,120px)] leading-[0.9] tracking-[-0.03em]">{next.name}</span>
              <span aria-hidden="true" className="mb-3 flex size-14 shrink-0 items-center justify-center rounded-full bg-accent text-[20px] text-accent-ink">
                →
              </span>
            </span>
          </span>
        </Link>
      </Reveal>
    </PageShell>
  );
};
