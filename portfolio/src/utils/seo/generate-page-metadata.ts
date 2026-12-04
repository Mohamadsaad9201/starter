/**
 * @fileoverview Standardised metadata + viewport generators for pages.
 *
 * Every page passes its OWN canonical path (`url`), so no page claims to be the
 * home page. Share image and icons are static files in /public (a static export
 * serves extension-less generated images as text/plain, which scrapers reject).
 */

import type { Metadata, Viewport } from "next";

import { siteConfig } from "@/lib/site";

interface MetadataProps {
  /** Page title; the site name is appended by the template (omit for home). */
  title?: string;
  description?: string;
  /** Canonical path for this page, e.g. `/work`. */
  url?: string;
  image?: string;
}

export function generateMetadata({
  title,
  description = siteConfig.description,
  url = "/",
  image = siteConfig.ogImage,
}: MetadataProps = {}): Metadata {
  const homeTitle = `${siteConfig.name} — ${siteConfig.tagline}`;
  const fullTitle = title ? `${title} — ${siteConfig.name}` : homeTitle;
  return {
    metadataBase: new URL(siteConfig.url),
    title: title ? { absolute: fullTitle } : homeTitle,
    description,
    applicationName: siteConfig.name,
    authors: [{ name: siteConfig.author }],
    creator: siteConfig.author,
    alternates: { canonical: url },
    openGraph: {
      title: fullTitle,
      description,
      url,
      siteName: siteConfig.name,
      locale: "en_US",
      type: "website",
      images: [{ url: image, width: 1200, height: 630, alt: fullTitle }],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [image],
    },
    icons: {
      icon: [{ url: "/icon.png", type: "image/png", sizes: "512x512" }],
      apple: [{ url: "/apple-touch-icon.png", sizes: "180x180" }],
    },
    manifest: "/manifest.webmanifest",
    robots: { index: true, follow: true },
  };
}

export function generateViewport(): Viewport {
  return {
    themeColor: siteConfig.themeColor,
    width: "device-width",
    initialScale: 1,
  };
}
