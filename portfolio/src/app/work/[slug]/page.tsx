import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { getProject, projects } from "@/data/projects";
import { generateMetadata as meta } from "@/utils/seo/generate-page-metadata";
import { CaseStudyView } from "@/views/work/case-study";

type Params = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const project = getProject((await params).slug);
  if (!project) return {};
  return meta({
    title: `${project.name} — ${project.discipline}`,
    description: project.summary,
    url: `/work/${project.slug}`,
    image: project.images[0].src,
  });
}

export default async function CaseStudyPage({ params }: Params) {
  const project = getProject((await params).slug);
  if (!project) notFound();
  return <CaseStudyView project={project} />;
}
