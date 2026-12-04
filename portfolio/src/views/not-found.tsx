import Link from "next/link";

import { Kicker } from "@/components/site/eyebrow";
import { PageShell } from "@/components/site/page-shell";

/** 404 — in the site's own language, with a way back to the work. */
export const NotFoundView = () => (
  <PageShell>
    <section className="min-h-[50vh]">
      <Kicker>404</Kicker>
      <h1 className="mt-6 font-display text-[clamp(56px,9vw,152px)] font-normal leading-[0.88] tracking-[-0.04em]">
        Lost in <em className="text-accent-soft">the edit.</em>
      </h1>
      <p className="mt-8 max-w-[28rem] text-[18px] text-muted">This page doesn’t exist — but the work does.</p>
      <div className="mt-10 flex gap-4">
        <Link href="/work" className="inline-flex items-center gap-3 rounded-btn bg-accent px-7 py-3.5 text-[13px] font-semibold uppercase leading-none tracking-[0.16em] text-accent-ink">
          See the work →
        </Link>
        <Link href="/" className="border-b border-line-strong pb-1 text-[15px] text-paper/80">
          Back to the showreel
        </Link>
      </div>
    </section>
  </PageShell>
);
