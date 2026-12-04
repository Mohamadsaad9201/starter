"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";

import { Reveal } from "@/components/site/reveal";
import { disciplines, projects, type Discipline } from "@/data/projects";
import { ProjectCard } from "@/views/work/project-card";

/**
 * Filter chips + the project grid. The filter lives in the URL
 * (`?discipline=Websites`) so the header's Websites / Creative links land on a
 * pre-filtered index and a filtered view can be shared.
 */
export const WorkIndexList = ({ active }: { active: Discipline | null }) => {
  const list = active ? projects.filter((p) => p.discipline === active) : projects;

  const chips: Array<{ label: string; href: string; on: boolean; count: number }> = [
    { label: "All", href: "/work", on: !active, count: projects.length },
    ...disciplines.map((d) => ({
      label: d,
      href: `/work?discipline=${d}`,
      on: active === d,
      count: projects.filter((p) => p.discipline === d).length,
    })),
  ];

  return (
    <>
      <nav aria-label="Filter projects" className="mt-12 flex flex-wrap gap-2">
        {chips.map((c) => (
          <Link
            key={c.label}
            href={c.href}
            scroll={false}
            aria-current={c.on ? "true" : undefined}
            className={`inline-flex items-center gap-2 rounded-btn border px-5 py-2.5 text-[14px] ${c.on ? "border-accent bg-accent text-accent-ink" : "border-line-strong text-paper/80"}`}
          >
            {c.label}
            <span className={c.on ? "text-accent-ink/60" : "text-muted"}>{c.count}</span>
          </Link>
        ))}
      </nav>

      <ul className="mt-12 grid grid-cols-2 gap-x-8 gap-y-16 max-sm:grid-cols-1">
        {list.map((p, i) => (
          <li key={p.slug} className={i === 0 ? "col-span-2 max-sm:col-span-1" : undefined}>
            <Reveal delay={i === 0 ? 0 : 80 * (i % 2)}>
              <ProjectCard project={p} index={projects.indexOf(p)} feature={i === 0} />
            </Reveal>
          </li>
        ))}
      </ul>
    </>
  );
};

/** Reads the filter from the URL (needs a Suspense boundary in a static export). */
export const WorkIndex = () => {
  const raw = useSearchParams().get("discipline");
  return <WorkIndexList active={disciplines.includes(raw as Discipline) ? (raw as Discipline) : null} />;
};
