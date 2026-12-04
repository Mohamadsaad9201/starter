/**
 * @fileoverview JSON-LD structured data — a Person (the designer) and the
 * WebSite they publish, linked by `@id`. Emitted once, in the root layout.
 */

import { siteConfig } from "@/lib/site";

export function getSiteStructuredData() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": `${siteConfig.url}/#person`,
        name: siteConfig.author,
        alternateName: "Moody",
        jobTitle: "Designer",
        url: siteConfig.url,
        image: `${siteConfig.url}/assets/mohamad-portrait.webp`,
        address: { "@type": "PostalAddress", addressRegion: "MI", addressCountry: "US" },
        worksFor: { "@type": "Organization", name: "Impackt Media" },
        knowsAbout: ["Brand identity", "Web design", "Creative direction"],
      },
      {
        "@type": "WebSite",
        "@id": `${siteConfig.url}/#website`,
        name: siteConfig.name,
        description: siteConfig.description,
        url: siteConfig.url,
        author: { "@id": `${siteConfig.url}/#person` },
      },
    ],
  };
}
