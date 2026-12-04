import type { Metadata } from "next";

import { generateMetadata as meta } from "@/utils/seo/generate-page-metadata";
import { AboutView } from "@/views/about";

export const metadata: Metadata = meta({
  title: "About",
  description: "Mohamad “Moody” Saad — independent designer in Michigan and co-founder of Impackt Media.",
  url: "/about",
});

export default function AboutPage() {
  return <AboutView />;
}
