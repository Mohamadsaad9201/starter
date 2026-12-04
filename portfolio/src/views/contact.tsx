import { Kicker } from "@/components/site/eyebrow";
import { PageShell } from "@/components/site/page-shell";
import { Reveal } from "@/components/site/reveal";
import { TextReveal } from "@/components/ui/text-reveal";
import { contactContent } from "@/data/mocks/contact";
import { ContactForm } from "@/views/contact/contact-form";

/** /contact — the project inquiry form (Netlify Forms: `design-inquiry`). */
export const ContactView = () => (
  <PageShell>
    <section className="grid grid-cols-[1fr_1.15fr] gap-[clamp(32px,6vw,120px)] max-md:grid-cols-1">
      <div>
        <Kicker>{contactContent.kicker}</Kicker>
        <TextReveal tag="h1" className="mt-6 font-display text-[clamp(56px,8vw,136px)] font-normal leading-[0.88] tracking-[-0.04em]">
          {contactContent.title}
        </TextReveal>
        <Reveal delay={150} className="mt-8 max-w-[28rem] text-[clamp(17px,1.35vw,20px)] leading-relaxed text-paper/80">
          <p>{contactContent.intro}</p>
        </Reveal>
      </div>
      <Reveal delay={200} className="rounded-panel border border-line bg-glass-dark p-[clamp(20px,3vw,44px)] backdrop-blur-xl">
        <ContactForm />
      </Reveal>
    </section>
  </PageShell>
);

/** /thanks — the no-JS form fallback's landing page. */
export const ThanksView = () => (
  <PageShell>
    <section className="min-h-[50vh]">
      <Kicker>{contactContent.kicker}</Kicker>
      <TextReveal tag="h1" className="mt-6 font-display text-[clamp(56px,8vw,136px)] font-normal leading-[0.88] tracking-[-0.04em]">
        {contactContent.success.title}
      </TextReveal>
      <p className="mt-8 text-[18px] text-muted">{contactContent.success.text}</p>
    </section>
  </PageShell>
);
