import type { Metadata } from "next";

import { generateMetadata as meta } from "@/utils/seo/generate-page-metadata";
import { ContactView } from "@/views/contact";

export const metadata: Metadata = meta({
  title: "Start a project",
  description: "Tell Mohamad Saad about your brand identity, website or creative direction project.",
  url: "/contact",
});

export default function ContactPage() {
  return <ContactView />;
}
