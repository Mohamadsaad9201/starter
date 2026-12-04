/**
 * Copy for the Moody Designs showreel home page. Fed to the view via props so
 * no string is hardcoded in a component. Project data lives in `data/projects`.
 */
import { projects } from "@/data/projects";

export interface NavLink {
  label: string;
  href: string;
}

export interface CatalistContent {
  url: string;
  /** Headline / subhead split into plain + emphasised runs. */
  lead: string;
  leadStrong: string;
  /** Dark card: pill label + title. Light card: search text. */
  pillLabel?: string;
  pillTitle?: string;
  searchText?: string;
  href: string;
}

export interface PortfolioItem {
  year: string;
  client: string;
  title: string;
  discipline: string;
  video: string;
  href: string;
  index: string;
}

export interface HeroContent {
  eyebrow: string;
  lines: [string, string];
  templatesTitle: string;
  tagline: [string, string];
  actions: NavLink[];
  bio: string;
  aboutLink: NavLink;
}

export interface ShowreelContent {
  brand: string;
  logo: string;
  nav: NavLink[];
  headerCta: NavLink;
  marquee: string[];
  hero: HeroContent;
  catalistDark: CatalistContent;
  catalistLight: CatalistContent;
  carouselCta: { button: string; href: string };
  sphere: {
    headingTop: string;
    headingBottom: string[];
    body: string[];
    cardLabel: string;
    cardUrl: string;
    cardHeading: string;
  };
  portfolio: { eyebrow: string; items: PortfolioItem[] };
  cta: {
    heading: string;
    headingFaded: string;
    sub: string;
    button: string;
    href: string;
    secondary: NavLink;
  };
}

export const siteNav: NavLink[] = [
  { label: "Work", href: "/work" },
  { label: "Websites", href: "/work?discipline=Websites" },
  { label: "Creative", href: "/work?discipline=Creative" },
  { label: "About", href: "/about" },
];

export const headerCta: NavLink = { label: "Start a project", href: "/contact" };

export const homeContent: ShowreelContent = {
  brand: "Moody Designs",
  logo: "/assets/showreel/star.svg",
  nav: siteNav,
  headerCta,
  marquee: ["Brand identity", "Web experiences", "Creative direction", "Design in motion"],
  hero: {
    eyebrow: "The portfolio of Mohamad Saad",
    lines: ["Moody", "Designs."],
    templatesTitle: "Selected\nwork",
    tagline: ["Brand identities.", "Digital experiences."],
    actions: [
      { label: "View the work", href: "/work" },
      { label: "Start a project", href: "/contact" },
    ],
    bio: "Independent designer in Michigan and co-founder of Impackt Media.",
    aboutLink: { label: "About the designer", href: "/about" },
  },
  catalistDark: {
    url: "Brand identity",
    pillLabel: "Creative direction",
    pillTitle: "Identity systems",
    lead: "From the first mark to ",
    leadStrong: "a complete identity.",
    href: "/work?discipline=Creative",
  },
  catalistLight: {
    url: "Web experiences",
    searchText: "Explore websites and digital experiences",
    lead: "Digital experiences, ",
    leadStrong: "designed for people.",
    href: "/work?discipline=Websites",
  },
  carouselCta: { button: "Explore all projects", href: "/work" },
  sphere: {
    headingTop: "Design",
    headingBottom: ["in", "motion."],
    body: [
      "I’m Mohamad “Moody” Saad, designer and co-founder of Impackt Media.",
      "Explore the projects behind the brands, the screens and the stories.",
    ],
    cardLabel: "Creative direction",
    cardUrl: "moodydesigns",
    cardHeading: "Design in motion",
  },
  portfolio: {
    eyebrow: "Selected work",
    items: projects.map((p, i) => ({
      year: p.year,
      client: p.client,
      title: p.name,
      discipline: p.discipline,
      video: p.video,
      href: `/work/${p.slug}`,
      index: String(i + 1).padStart(2, "0"),
    })),
  },
  cta: {
    heading: "Have a project",
    headingFaded: "in mind?",
    sub: "Brand identities, websites and creative direction — tell me what you’re building.",
    button: "Start a project",
    href: "/contact",
    secondary: { label: "Browse all work", href: "/work" },
  },
};
