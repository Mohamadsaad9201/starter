"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";

import { Hover } from "@/components/animation/springs/hover";
import type { Project } from "@/data/projects";

export interface ProjectCardProps {
  project: Project;
  index: number;
  /** The lead card spans the full row with a wider crop. */
  feature?: boolean;
}

/** One project in the index: cover image (spring zoom on hover), title, meta. */
export const ProjectCard = ({ project, index, feature = false }: ProjectCardProps) => {
  const ref = useRef<HTMLAnchorElement>(null);
  const cover = project.images[0];
  return (
    <Link ref={ref} href={`/work/${project.slug}`} className="group block">
      <span
        className={`relative block overflow-hidden rounded-panel bg-surface ring-1 ring-line ${feature ? "aspect-[16/8] max-sm:aspect-[4/3]" : "aspect-[4/3]"}`}
      >
        <Hover
          tag="span"
          trigger={ref}
          from={{ transform: "scale(1.0)" }}
          to={{ transform: "scale(1.045)" }}
          config={{ tension: 120, friction: 26 }}
          className="absolute inset-0 block"
        >
          <Image
            src={cover.src}
            alt={cover.alt}
            fill
            sizes={feature ? "92vw" : "(max-width: 640px) 92vw, 45vw"}
            className="object-cover"
            priority={index === 0}
          />
        </Hover>
        <span aria-hidden="true" className="absolute inset-0 bg-pf-scrim" />
        <span className="absolute left-5 top-5 rounded-btn border border-glass-border bg-glass-dark px-3.5 py-1.5 text-[12px] text-paper backdrop-blur-md">
          {project.discipline} <span className="text-accent">·</span> {project.year}
        </span>
        <span className="absolute right-5 top-5 font-display text-[15px] text-paper/70">
          {String(index + 1).padStart(2, "0")}
        </span>
      </span>
      <span className="mt-5 flex items-start justify-between gap-6">
        <span>
          <span className={`block font-display leading-[0.95] tracking-[-0.02em] ${feature ? "text-[clamp(36px,4.6vw,72px)]" : "text-[clamp(30px,3vw,48px)]"}`}>
            {project.name}
          </span>
          <span className="mt-3 block max-w-[38rem] text-[15px] leading-relaxed text-muted">{project.summary}</span>
        </span>
        <Hover
          tag="span"
          trigger={ref}
          from={{ transform: "translate(0px,0px)" }}
          to={{ transform: "translate(3px,-3px)" }}
          className="mt-2 flex size-11 shrink-0 items-center justify-center rounded-full border border-line-strong text-accent"
        >
          ↗
        </Hover>
      </span>
    </Link>
  );
};
