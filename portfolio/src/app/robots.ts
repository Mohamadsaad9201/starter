import type { MetadataRoute } from "next";

import { siteConfig } from "@/lib/site";

export const dynamic = "force-static";

/** `/robots.txt` — everything is crawlable; points at the sitemap. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: "/thanks" },
    sitemap: `${siteConfig.url}/sitemap.xml`,
  };
}
