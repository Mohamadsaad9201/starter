/**
 * Site-wide configuration — the single source of truth for SEO.
 * Consumed by the metadata generator, `robots.ts`, `sitemap.ts` and the JSON-LD
 * helper. Set `NEXT_PUBLIC_SITE_URL` when the site moves to a custom domain.
 */
import { publicEnv } from "@/env";

export const siteConfig = {
  name: "Moody Designs",
  tagline: "Design by Mohamad Saad",
  description:
    "The portfolio of Mohamad “Moody” Saad — brand identities, websites and creative direction from an independent designer in Michigan and co-founder of Impackt Media.",
  url: publicEnv.NEXT_PUBLIC_SITE_URL ?? "https://moody-designs.netlify.app",
  author: "Mohamad Saad",
  role: "brand & web designer in Michigan",
  location: "Michigan, USA",
  /** Static share image (1200×630) in /public. */
  ogImage: "/og.png",
  themeColor: "#0a0a0c",
} as const;
