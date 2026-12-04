import type { Metadata } from "next";

import { generateMetadata as meta } from "@/utils/seo/generate-page-metadata";
import { WorkView } from "@/views/work";

export const metadata: Metadata = meta({
  title: "Work",
  description: "Selected brand identity, website and creative direction projects by Michigan designer Mohamad Saad.",
  url: "/work",
});

export default function WorkPage() {
  return <WorkView />;
}
