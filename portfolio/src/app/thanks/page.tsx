import type { Metadata } from "next";

import { generateMetadata as meta } from "@/utils/seo/generate-page-metadata";
import { ThanksView } from "@/views/contact";

export const metadata: Metadata = { ...meta({ title: "Thank you", url: "/thanks" }), robots: { index: false, follow: true } };

export default function ThanksPage() {
  return <ThanksView />;
}
