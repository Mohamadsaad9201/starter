/**
 * The project archive — the single source for the home showreel's portfolio
 * rail, the /work index and every /work/[slug] case study. Copy is Mohamad's
 * own (carried over from the previous site); add a project by appending here.
 */

export type Discipline = "Websites" | "Creative";

export interface ProjectImage {
  src: string;
  alt: string;
  width: number;
  height: number;
}

export interface Project {
  slug: string;
  name: string;
  discipline: Discipline;
  year: string;
  /** One line for cards and meta descriptions. */
  summary: string;
  /** What Mohamad did on the project. */
  role: string;
  /** Who it was for — shown as the case study's client line. */
  client: string;
  /** Live site, when there is one. */
  url?: string;
  /** Short looping clip for the home showreel rail. */
  video: string;
  /** Cover first; the rest form the case-study gallery. */
  images: ProjectImage[];
}

const A = "/assets/work";

export const projects: Project[] = [
  {
    slug: "halalworlddepot",
    name: "HalalWorldDepot",
    discipline: "Creative",
    year: "2026",
    summary:
      "Serving imagery for the HalalWorldDepot storefront — the Steakhouse and Nihari boxes, from a butcher’s selection to a finished meal.",
    role: "Creative direction · Product imagery",
    client: "HalalWorldDepot",
    url: "https://halalworlddepot.com",
    video: "/assets/showreel/halalworlddepot.mp4",
    images: [
      { src: `${A}/steak.webp`, alt: "Steakhouse Box serving image from the HalalWorldDepot storefront", width: 1100, height: 1100 },
      { src: `${A}/nihari.webp`, alt: "Nihari Box serving image from the HalalWorldDepot storefront", width: 1100, height: 1100 },
    ],
  },
  {
    slug: "horizon-health",
    name: "Horizon Health",
    discipline: "Websites",
    year: "2026",
    summary:
      "A focused booking page for truck drivers in Dearborn. The price, what to bring and how to book sit together so drivers can plan their visit.",
    role: "DOT physical landing page · Web design",
    client: "Horizon Health",
    url: "https://horizondotexam.netlify.app",
    video: "/assets/showreel/horizon-health.mp4",
    images: [
      { src: `${A}/horizon-cover.webp`, alt: "Horizon Health landing page with a booking card beside the headline", width: 1440, height: 920 },
      { src: `${A}/horizon-detail.webp`, alt: "Exam pricing and medical certification information", width: 1440, height: 920 },
    ],
  },
  {
    slug: "down-and-dirty",
    name: "Down & Dirty Sewer",
    discipline: "Websites",
    year: "2026",
    summary:
      "A local service website that helps homeowners check their ZIP code and find the right service, from emergency drain clearing to septic pumping.",
    role: "Service pages · Website design",
    client: "Down & Dirty Sewer",
    url: "https://downanddirtysewer.com",
    video: "/assets/showreel/down-and-dirty.mp4",
    images: [
      { src: `${A}/sewer-detail.webp`, alt: "Service area checker and service cards on the Down & Dirty website", width: 1440, height: 920 },
      { src: `${A}/sewer.webp`, alt: "Down & Dirty Sewer branded truck, photographed for the website", width: 1366, height: 768 },
    ],
  },
];

export const disciplines: Discipline[] = ["Websites", "Creative"];

export const getProject = (slug: string) => projects.find((p) => p.slug === slug);

/** The project after `slug`, wrapping — the case study's "next project" link. */
export const nextProject = (slug: string) => {
  const i = projects.findIndex((p) => p.slug === slug);
  return projects[(i + 1) % projects.length];
};
