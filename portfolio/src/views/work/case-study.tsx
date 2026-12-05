import Image from "next/image";
import Link from "next/link";

import { Kicker } from "@/components/site/eyebrow";
import { PageShell } from "@/components/site/page-shell";
import { Reveal } from "@/components/site/reveal";
import { TextReveal } from "@/components/ui/text-reveal";
import { nextProject, projectMeta, type Project } from "@/data/projects";

/**
 * /work/[slug] — one project: headline + summary, a facts ledger, the looping
 * showreel clip, the image gallery, and a full-bleed "next project" hand-off.
 */
export const CaseStudyView = ({ project }: { project: Project }) => {
  const next = nextProject(project.slug);
  const [cover] = project.images;
  // A gallery of clips (paid-social films) needs no lead figure; otherwise the
  // lead is the header clip (cover as poster) or the cover itself.
  const hasClips = project.images.some((img) => img.video);
  // A site recording's poster is its own first frame, so it isn't repeated
  // below; any other cover leads the gallery when a header clip plays.
  const coverIsPoster = cover.src.endsWith("/poster.webp");
  const gallery =
    hasClips || (project.video && !coverIsPoster)
      ? project.images
      : project.images.slice(1);
  // Consecutive images that share a `group` (a channel, a deliverable) form
  // one titled section; ungrouped galleries render as a single section.
  const sections = gallery.reduce<{ group?: string; items: typeof gallery }[]>(
    (acc, img) => {
      const last = acc.at(-1);
      if (last && last.group === img.group) last.items.push(img);
      else acc.push({ group: img.group, items: [img] });
      return acc;
    },
    [],
  );
  const facts = [
    { label: "Client", value: project.client },
    { label: "Role", value: project.role },
    {
      label: project.channels ? "Channels" : "Discipline",
      value: project.channels ?? project.discipline,
    },
    { label: "Year", value: project.year },
  ].filter((f): f is { label: string; value: string } => Boolean(f.value));

  return (
    <PageShell>
      <article>
        <Link
          href="/work"
          className="inline-flex items-center gap-2 text-[14px] text-paper/70"
        >
          <span aria-hidden="true">←</span> All work
        </Link>

        <header className="mt-10 grid grid-cols-[1.3fr_1fr] items-end gap-12 max-md:grid-cols-1">
          <div>
            <Kicker>{projectMeta(project)}</Kicker>
            <TextReveal
              tag="h1"
              className="mt-6 font-display text-[clamp(56px,9vw,152px)] font-normal leading-[0.88] tracking-[-0.04em]"
            >
              {project.name}
            </TextReveal>
          </div>
          <Reveal delay={150} className="flex flex-col gap-6">
            <p className="text-[clamp(17px,1.4vw,21px)] leading-relaxed text-paper/85">
              {project.summary}
            </p>
            {project.url && (
              <a
                href={project.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-fit items-center gap-3 rounded-btn bg-accent px-6 py-3.5 text-[13px] font-semibold uppercase leading-none tracking-[0.16em] text-accent-ink"
              >
                Visit the live site <span aria-hidden="true">↗</span>
              </a>
            )}
          </Reveal>
        </header>

        <Reveal delay={100}>
          <dl
            className={`mt-16 grid border-y border-line max-md:grid-cols-2 ${facts.length === 4 ? "grid-cols-4" : "grid-cols-3"}`}
          >
            {facts.map((f) => (
              <div
                key={f.label}
                className="border-line py-6 pr-6 [&:not(:first-child)]:border-l [&:not(:first-child)]:pl-6 max-md:[&:nth-child(3)]:border-l-0 max-md:[&:nth-child(3)]:pl-0"
              >
                <dt className="text-[12px] uppercase tracking-[0.2em] text-muted">
                  {f.label}
                </dt>
                <dd className="mt-2 text-[16px] text-paper">{f.value}</dd>
              </div>
            ))}
          </dl>
        </Reveal>

        {!hasClips && (
          <Reveal className="mt-16">
            <figure className="relative overflow-hidden rounded-panel bg-surface ring-1 ring-line">
              {project.video ? (
                <video
                  className="block w-full object-cover"
                  style={{ aspectRatio: `${cover.width} / ${cover.height}` }}
                  src={project.video}
                  poster={cover.src}
                  autoPlay
                  loop
                  muted
                  playsInline
                  preload="metadata"
                  aria-label={`${project.name} — project clip`}
                />
              ) : (
                <span
                  className="relative block max-h-[86vh]"
                  style={{ aspectRatio: `${cover.width} / ${cover.height}` }}
                >
                  <Image
                    src={cover.src}
                    alt={cover.alt}
                    fill
                    priority
                    sizes="92vw"
                    className="object-contain"
                  />
                </span>
              )}
            </figure>
          </Reveal>
        )}

        {/* Gallery — masonry of mixed formats, titled by channel when grouped. */}
        {sections.map((section, si) => (
          <section
            key={section.group ?? si}
            aria-label={section.group}
            className={section.group ? "mt-24" : hasClips ? "mt-16" : "mt-8"}
          >
            {section.group && (
              <Reveal className="mb-10 flex items-end justify-between gap-6 border-b border-line pb-5">
                <h2 className="font-display text-[clamp(32px,4vw,56px)] leading-none tracking-[-0.03em]">
                  {section.group}
                </h2>
                <span className="text-[12px] uppercase tracking-[0.2em] text-muted">
                  {String(section.items.length).padStart(2, "0")} pieces
                </span>
              </Reveal>
            )}
            <ul className="columns-2 gap-8 max-sm:columns-1 [&>li]:mb-8 [&>li]:break-inside-avoid">
              {section.items.map((img, i) => (
                <li key={img.src}>
                  <Reveal delay={i % 2 ? 120 : 0}>
                    <figure>
                      <span
                        className="relative block overflow-hidden rounded-panel bg-surface ring-1 ring-line"
                        style={{ aspectRatio: `${img.width} / ${img.height}` }}
                      >
                        {img.video ? (
                          <video
                            className="absolute inset-0 size-full object-cover"
                            src={img.video}
                            poster={img.src}
                            autoPlay
                            loop
                            muted
                            playsInline
                            preload="none"
                            aria-label={img.alt}
                          />
                        ) : (
                          <Image
                            src={img.src}
                            alt={img.alt}
                            fill
                            sizes="(max-width: 640px) 92vw, 46vw"
                            className="object-cover"
                          />
                        )}
                      </span>
                      <figcaption className="mt-3 text-[13px] text-muted">
                        {img.alt}
                      </figcaption>
                    </figure>
                  </Reveal>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </article>

      <Reveal className="mt-28">
        <Link
          href={`/work/${next.slug}`}
          className="group relative block overflow-hidden rounded-panel ring-1 ring-line"
        >
          <span className="relative block aspect-[16/6] max-sm:aspect-[4/3]">
            <Image
              src={next.images[0].src}
              alt=""
              fill
              sizes="92vw"
              className="object-cover opacity-60"
            />
            <span aria-hidden="true" className="absolute inset-0 bg-pf-scrim" />
          </span>
          <span className="absolute inset-0 flex flex-col justify-end p-[clamp(20px,4vw,56px)]">
            <span className="text-[12px] uppercase tracking-[0.24em] text-paper/70">
              Next project
            </span>
            <span className="mt-3 flex items-end justify-between gap-6">
              <span className="font-display text-[clamp(44px,7vw,120px)] leading-[0.9] tracking-[-0.03em]">
                {next.name}
              </span>
              <span
                aria-hidden="true"
                className="mb-3 flex size-14 shrink-0 items-center justify-center rounded-btn bg-accent text-[20px] text-accent-ink"
              >
                →
              </span>
            </span>
          </span>
        </Link>
      </Reveal>
    </PageShell>
  );
};
