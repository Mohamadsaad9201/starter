import type { MetadataRoute } from "next";

import { projects } from "@/data/projects";
import { siteConfig } from "@/lib/site";

export const dynamic = "force-static";

/** `/sitemap.xml` — every public route, case studies included. */
export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const page = (path: string, priority: number): MetadataRoute.Sitemap[number] => ({
    url: `${siteConfig.url}${path}`,
    lastModified: now,
    changeFrequency: "monthly",
    priority,
  });
  return [
    page("", 1),
    page("/work", 0.9),
    ...projects.map((p) => page(`/work/${p.slug}`, 0.8)),
    page("/about", 0.7),
    page("/contact", 0.6),
  ];
}
