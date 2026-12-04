/**
 * Site-wide configuration — the single source of truth for SEO.
 *
 * Consumed by the metadata generator, `robots.ts`, `sitemap.ts`, and the
 * JSON-LD structured-data helper. Update the placeholder values per project.
 */
import { getServerEnv, publicEnv } from "@/env";

/**
 * Vercel's production domain, read at build time — the fallback when a deploy
 * doesn't set `NEXT_PUBLIC_SITE_URL` (none did: the live canonical said
 * localhost). Server-only: every consumer of `siteConfig` renders on the server.
 */
const vercelProduction = getServerEnv().VERCEL_PROJECT_PRODUCTION_URL;

export const siteConfig = {
  name: "Royale Jewelers",
  /** Shown as the browser tab and the share card's heading. */
  title: "Royale Jewelers — Fine Jewelry in West Covina, CA",
  description:
    "Engagement rings, diamonds and fine jewelry at 609 Plaza Dr, West " +
    "Covina, CA. Rings, necklaces, earrings and bracelets since 2008.",
  /**
   * Public origin, no trailing slash. Drives canonical URLs, OG tags, the
   * sitemap, and JSON-LD. Set `NEXT_PUBLIC_SITE_URL` in production.
   */
  url:
    publicEnv.NEXT_PUBLIC_SITE_URL ??
    (vercelProduction ? `https://${vercelProduction}` : "http://localhost:3000"),
  /** Default Open Graph / Twitter share image (path under `public/`). */
  ogImage: "/open-graph.png",
  ogImageAlt: "Royale Jewelers — fine jewelry, West Covina",
  /**
   * No handle until there is one. A guess here would tag a real account that
   * belongs to somebody else, and the card reads better with the field absent
   * than with the wrong name in it.
   */
  twitterHandle: undefined as string | undefined,
  author: "Royale Jewelers",
  /**
   * The address bar, matched to the top of the page rather than to the darkest
   * colour in the palette — the first thing under it is the hero's surface.
   */
  themeColor: "#f4f0ec",
} as const;
