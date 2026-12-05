/**
 * Copy for the Moody Designs home page (the paper page after the Halcyon flight; the flight's own copy lives in `config/journey.ts`). Fed to the view via props so
 * no string is hardcoded in a component. Project data lives in `data/projects`.
 */
export interface NavLink {
  label: string;
  href: string;
}

export const siteNav: NavLink[] = [
  { label: "Work", href: "/work" },
  { label: "Websites", href: "/work?discipline=Websites" },
  { label: "Campaigns", href: "/work?discipline=Campaigns" },
  { label: "About", href: "/about" },
];

export const headerCta: NavLink = { label: "Start a project", href: "/contact" };

export interface HomeContent {
  intro: { kicker: string; lead: string; leadEmphasis: string; body: string; links: NavLink[] };
  work: { kicker: string; heading: string; all: NavLink };
  note: { kicker: string; quote: string };
  practice: { kicker: string; heading: string; items: { title: string; body: string; href: string }[] };
}

export const homeContent: HomeContent = {
  intro: {
    kicker: "The portfolio of Mohamad Saad",
    lead: "Campaigns, packaging and websites —",
    leadEmphasis: "made with care, built to last.",
    body: "I’m Mohamad “Moody” Saad, an independent designer in Michigan and co-founder of Impackt Media. I work closely with a small number of clients at a time, from the first idea to the last placement.",
    links: [
      { label: "View the work", href: "/work" },
      { label: "About me", href: "/about" },
    ],
  },
  work: {
    kicker: "Selected work",
    heading: "A few recent projects.",
    all: { label: "See every project", href: "/work" },
  },
  note: {
    kicker: "How I work",
    quote: "Every project gets the attention I’d want for my own brand: one idea, carried carefully to every placement.",
  },
  practice: {
    kicker: "The practice",
    heading: "What I make.",
    items: [
      { title: "Campaigns", body: "Retail, print, email and paid social — one idea, carried to every channel.", href: "/work?discipline=Campaigns" },
      { title: "Websites", body: "Storefronts and sites designed for the people who use them.", href: "/work?discipline=Websites" },
      { title: "Packaging", body: "Boxes, labels and wordmarks made to be picked up.", href: "/work?discipline=Packaging" },
      { title: "Identity", body: "Names, marks and the systems that hold a brand together.", href: "/work?discipline=Identity" },
    ],
  },
};
