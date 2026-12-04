import { Suspense } from "react";

import { Kicker } from "@/components/site/eyebrow";
import { PageShell } from "@/components/site/page-shell";
import { Reveal } from "@/components/site/reveal";
import { TextReveal } from "@/components/ui/text-reveal";
import { projects } from "@/data/projects";
import { WorkIndex, WorkIndexList } from "@/views/work/work-index";

/** /work — the project index (replaces the old archive.html). */
export const WorkView = () => (
  <PageShell>
    <header className="flex flex-wrap items-end justify-between gap-8">
      <div>
        <Kicker>Project index</Kicker>
        <TextReveal tag="h1" className="mt-6 font-display text-[clamp(64px,11vw,184px)] font-normal leading-[0.86] tracking-[-0.04em]">
          Selected work.
        </TextReveal>
      </div>
      <Reveal delay={200} className="max-w-[24rem] pb-3 text-[16px] leading-relaxed text-muted">
        <p>
          {String(projects.length).padStart(2, "0")} projects across brand identity, websites and creative direction —
          each with the story behind the screens.
        </p>
      </Reveal>
    </header>
    <Suspense fallback={<WorkIndexList active={null} />}>
      <WorkIndex />
    </Suspense>
  </PageShell>
);
