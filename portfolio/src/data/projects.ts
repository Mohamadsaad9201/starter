/**
 * The project archive — the single source for the home showreel's portfolio
 * rail, the /work index and every /work/[slug] case study. Copy is Mohamad's
 * own or drafted from the project files; add a project by appending here.
 */

export type Discipline = "Campaigns" | "Packaging" | "Websites";

export interface ProjectImage {
  src: string;
  alt: string;
  width: number;
  height: number;
  /** When set, the gallery plays this clip with `src` as its poster. */
  video?: string;
}

export interface Project {
  slug: string;
  name: string;
  discipline: Discipline;
  /** Shown on cards and the facts ledger when known. */
  year?: string;
  /** One line for cards and meta descriptions. */
  summary: string;
  /** What Mohamad did on the project. */
  role: string;
  /** Who it was for — shown as the case study's client line. */
  client: string;
  /** Where the work ran — listed in the facts ledger. */
  channels?: string;
  /** Live site, when there is one. */
  url?: string;
  /** Looping clip for the home rail + case-study header; the cover image stands in when absent. */
  video?: string;
  /** On the home showreel's portfolio rail. */
  featured?: boolean;
  /** Cover first; the rest form the case-study gallery. */
  images: ProjectImage[];
}

const A = "/assets/work";

export const projects: Project[] = [
  {
    slug: "skyborne",
    name: "Skyborne",
    discipline: "Campaigns",
    summary:
      "Paid-social films for Skyborne’s leather travel goods — product launches and a holiday gifting campaign, cut for stories, reels and the feed.",
    role: "Paid social · Motion",
    client: "Skyborne",
    channels: "Instagram & Facebook stories, reels and feed",
    video: "/assets/work/skyborne/trigger-feed.mp4",
    featured: true,
    images: [
      { src: "/assets/work/skyborne/trigger-feed.webp", video: "/assets/work/skyborne/trigger-feed.mp4", alt: "Skyborne Trigger PLUS+ Black Friday feed ad", width: 1080, height: 1080 },
      { src: "/assets/work/skyborne/smart-pack-story.webp", video: "/assets/work/skyborne/smart-pack-story.mp4", alt: "Skyborne Smart-Pack PLUS+ story and reel ad", width: 1080, height: 1920 },
      { src: "/assets/work/skyborne/gift-organized.webp", video: "/assets/work/skyborne/gift-organized.mp4", alt: "Skyborne “The gift of an organized 2022” holiday ad", width: 1080, height: 1080 },
      { src: "/assets/work/skyborne/story-first.webp", video: "/assets/work/skyborne/story-first.mp4", alt: "Skyborne Smart-Folio story ad", width: 1080, height: 1920 },
    ],
  },
  {
    slug: "nar",
    name: "NAR",
    discipline: "Campaigns",
    year: "2026",
    summary:
      "Seasonal retail campaigns for NAR’s dispensaries in Michigan, Ohio and New Jersey — one idea carried across in-store screens, print, email, the app and paid social.",
    role: "Campaign design · Art direction",
    client: "NAR",
    channels: "In-store TV · Print · Email · App & Dutchie banners · Meta ads · Web",
    url: "https://narlifestyle.com",
    featured: true,
    images: [
      { src: "/assets/work/nar/pluto-pucks-tv.webp", alt: "Pluto Pucks live resin launch on the in-store TV", width: 1600, height: 900 },
      { src: "/assets/work/nar/ounces-meta.webp", alt: "‘Ounces available in NJ’ Meta ad", width: 1000, height: 1328 },
      { src: "/assets/work/nar/first-order-meta.webp", alt: "‘40% off your first order’ Instagram ad", width: 1000, height: 1328 },
      { src: "/assets/work/nar/first-order-landing.webp", alt: "Landing page for the 40% off first-order Meta campaign", width: 754, height: 1600 },
      { src: "/assets/work/nar/category-icons.webp", alt: "Illustrated product-category icons for the NAR website: flower, pre-rolls, edibles, concentrates, tinctures and vaporizers", width: 1560, height: 1040 },
      { src: "/assets/work/nar/narcade-print.webp", alt: "‘Welcome to the Narcade’ app game flyer for Green Wednesday, Black Friday and Cyber Monday", width: 816, height: 1056 },
      { src: "/assets/work/nar/vendor-day-print.webp", alt: "Green Wednesday vendor day flyer", width: 816, height: 1056 },
      { src: "/assets/work/nar/food-truck-tv.webp", alt: "‘Meet your new neighbor’ food-truck event screen", width: 1600, height: 900 },
      { src: "/assets/work/nar/loyalty.webp", alt: "Loyalty programme tiers graphic for the NAR website", width: 1024, height: 793 },
      { src: "/assets/work/nar/holiday-bundles-tv.webp", alt: "Merry & Bright holiday bundles shown on NAR’s in-store TV", width: 1600, height: 900 },
      { src: "/assets/work/nar/tis-the-season-tv.webp", alt: "“’Tis the season to save” Power Hour and Happy Hour screen for NAR’s in-store TVs", width: 1600, height: 900 },
      { src: "/assets/work/nar/holiday-bundles-print.webp", alt: "Holiday bundles flyer, 8.5 × 11 print", width: 816, height: 1056 },
      { src: "/assets/work/nar/power-hour-print.webp", alt: "Power Hour and Happy Hour holiday flyer", width: 816, height: 1056 },
    ],
  },
  {
    slug: "halalworlddepot",
    name: "HalalWorldDepot",
    discipline: "Campaigns",
    year: "2026",
    summary:
      "Product imagery, Klaviyo emails and paid ads for the HalalWorldDepot storefront — from the Steakhouse and Nihari boxes to the Black Friday freezer event and the Thanksgiving turkey launch.",
    role: "Creative direction · Email · Paid ads",
    client: "HalalWorldDepot",
    channels: "Storefront · Klaviyo email · Google display · Meta ads",
    url: "https://halalworlddepot.com",
    video: "/assets/showreel/halalworlddepot.mp4",
    featured: true,
    images: [
      { src: `${A}/steak.webp`, alt: "Steakhouse Box serving image from the HalalWorldDepot storefront", width: 1100, height: 1100 },
      { src: `${A}/nihari.webp`, alt: "Nihari Box serving image from the HalalWorldDepot storefront", width: 1100, height: 1100 },
      { src: "/assets/work/halalworlddepot/email-black-friday-open.webp", alt: "HalalWorldDepot ‘Black Friday. Dinner wins.’ email", width: 800, height: 1000 },
      { src: "/assets/work/halalworlddepot/email-bfcm-the-four.webp", alt: "HalalWorldDepot ‘These are the four’ Black Friday freezer email", width: 800, height: 1000 },
      { src: "/assets/work/halalworlddepot/email-bfcm-focused-event.webp", alt: "HalalWorldDepot ‘Four products. Chosen on purpose.’ email", width: 800, height: 1000 },
      { src: "/assets/work/halalworlddepot/email-jummah-buy-with-intention.webp", alt: "HalalWorldDepot ‘Buy with intention’ Jummah email", width: 800, height: 1000 },
      { src: "/assets/work/halalworlddepot/email-whole-turkeys-now-shipping.webp", alt: "HalalWorldDepot ‘Whole turkeys are now shipping’ email", width: 800, height: 1000 },
      { src: "/assets/work/halalworlddepot/email-turkey-arrival-guide.webp", alt: "HalalWorldDepot Turkey arrival guide email", width: 800, height: 1000 },
      { src: "/assets/work/halalworlddepot/ramadan-google.webp", alt: "‘Halal delivery for a hassle-free Ramadan’ Google display ad", width: 1200, height: 628 },
      { src: "/assets/work/halalworlddepot/ribeye-google.webp", alt: "Ramadan ribeye Google display ad", width: 1200, height: 628 },
      { src: "/assets/work/halalworlddepot/smoked-turkey-meta.webp", alt: "‘Halal smoked deli turkey’ Meta ad", width: 1080, height: 1080 },
      { src: "/assets/work/halalworlddepot/pepperoni-meta.webp", alt: "‘Halal beef pepperoni’ Meta ad", width: 1080, height: 1080 },
    ],
  },
  {
    slug: "frederick-benjamin",
    name: "Frederick Benjamin",
    discipline: "Campaigns",
    summary:
      "Paid-social creative for Frederick Benjamin’s men’s grooming line — offers, customer testimonials and clean-ingredient messaging built around 360 waves.",
    role: "Paid social design",
    client: "Frederick Benjamin",
    channels: "Meta feed ads · Offers · Testimonials",
    featured: true,
    images: [
      { src: "/assets/work/frederick-benjamin/clean-ingredients-1.webp", alt: "Clean-ingredients Meta ad with the Daily Hydrator", width: 1080, height: 1080 },
      { src: "/assets/work/frederick-benjamin/style-your-waves.webp", alt: "‘Style your waves with confidence’ offer ad", width: 1200, height: 1200 },
      { src: "/assets/work/frederick-benjamin/360-wave-essentials.webp", alt: "‘360 wave essentials’ 25% off ad", width: 1080, height: 1080 },
      { src: "/assets/work/frederick-benjamin/keep-hydrated.webp", alt: "‘Keep your hair hydrated’ product ad", width: 1200, height: 1200 },
      { src: "/assets/work/frederick-benjamin/waves-portrait.webp", alt: "‘Style your waves with confidence’ 4:5 ad", width: 960, height: 1200 },
      { src: "/assets/work/frederick-benjamin/testimonial-top-tier.webp", alt: "Customer testimonial ad: ‘Top tier product’", width: 1080, height: 1080 },
      { src: "/assets/work/frederick-benjamin/testimonial-softness.webp", alt: "Customer testimonial ad: ‘Softness’", width: 1080, height: 1080 },
      { src: "/assets/work/frederick-benjamin/clean-ingredients-2.webp", alt: "Clean-ingredients Meta ad, styling moment", width: 1080, height: 1080 },
      { src: "/assets/work/frederick-benjamin/bundle.webp", alt: "‘The best hair care bundle on the internet’ ad", width: 1200, height: 1200 },
      { src: "/assets/work/frederick-benjamin/signature-collection.webp", alt: "Signature Man Collection ad: paraben, sulfate and fragrance free", width: 1200, height: 1200 },
    ],
  },
  {
    slug: "trusmoke",
    name: "TruSmoke",
    discipline: "Packaging",
    year: "2026",
    summary:
      "Flower-bag packaging directions for TruSmoke — ice monochrome and holographic finishes, two wordmark lockups and a full-bleed dragon illustration for the back.",
    role: "Packaging design · Design review",
    client: "TruSmoke",
    channels: "Retail flower packaging",
    images: [
      { src: "/assets/work/trusmoke/front-c.webp", alt: "TruSmoke flower bag, Front C — rainbow holographic, stacked wordmark", width: 1000, height: 1112 },
      { src: "/assets/work/trusmoke/front-a.webp", alt: "TruSmoke flower bag, Front A — ice monochrome, simplified", width: 1000, height: 1112 },
      { src: "/assets/work/trusmoke/front-b.webp", alt: "TruSmoke flower bag, Front B — ice monochrome, one-line wordmark", width: 1000, height: 1112 },
      { src: "/assets/work/trusmoke/front-d.webp", alt: "TruSmoke flower bag, Front D — rainbow holographic, bigger mark", width: 1000, height: 1112 },
      { src: "/assets/work/trusmoke/back-c.webp", alt: "TruSmoke flower bag, Back C — ice monochrome dragon illustration", width: 1000, height: 1112 },
      { src: "/assets/work/trusmoke/back-d.webp", alt: "TruSmoke flower bag, Back D — violet holographic dragon illustration", width: 1000, height: 1112 },
      { src: "/assets/work/trusmoke/back-a.webp", alt: "TruSmoke flower bag, Back A — ice monochrome with legal panel", width: 1000, height: 1112 },
      { src: "/assets/work/trusmoke/back-b.webp", alt: "TruSmoke flower bag, Back B — rainbow holographic with legal panel", width: 1000, height: 1112 },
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
    featured: true,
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

export const disciplines: Discipline[] = ["Campaigns", "Packaging", "Websites"];

export const featuredProjects = projects.filter((p) => p.featured);

export const getProject = (slug: string) => projects.find((p) => p.slug === slug);

/** The project after `slug`, wrapping — the case study's "next project" link. */
export const nextProject = (slug: string) => {
  const i = projects.findIndex((p) => p.slug === slug);
  return projects[(i + 1) % projects.length];
};

/** "Campaigns · 2026", or just the discipline when the year isn’t recorded. */
export const projectMeta = (p: Project) => (p.year ? `${p.discipline} · ${p.year}` : p.discipline);
