import type { Metadata, Viewport } from "next";

import { instrumentSerif, interTight, manrope } from "@/app/fonts";
import {
  generateMetadata,
  generateViewport,
} from "@/utils/seo/generate-page-metadata";
import { siteConfig } from "@/lib/site";
import { getSiteStructuredData } from "@/utils/seo/structured-data";

import { LazyCookie } from "@/components/common/cookie";
import { originSyncScript } from "@/components/common/origin-sync";
import { AdaptiveGrid } from "@/components/common/grid";
import { ReducedMotion } from "@/components/common/reduced-motion";
import { ScrollLayout } from "@/layouts/scroll-layout";

import "@/app/globals.css";

export const metadata: Metadata = generateMetadata();
export const viewport: Viewport = generateViewport();

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // Browser extensions commonly stamp attributes onto <html>/<body> before
    // React hydrates. A mismatch at the root makes React discard the server
    // HTML entirely and re-render, which strands the streamed page behind an
    // empty Suspense fallback. Suppressing the warning here scopes the leniency
    // to these two elements only.
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${manrope.variable} ${instrumentSerif.variable} ${interTight.variable}`}
        suppressHydrationWarning
      >
        {/* Canonical + share URLs follow the origin serving the page (D-035). */}
        <script
          dangerouslySetInnerHTML={{ __html: originSyncScript(siteConfig.url) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(getSiteStructuredData()),
          }}
        />
        <ScrollLayout>
          <AdaptiveGrid />
          <ReducedMotion />
          <LazyCookie />
          {children}
        </ScrollLayout>
      </body>
    </html>
  );
}
