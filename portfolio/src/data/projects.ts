/**
 * The project archive — the single source for the home showreel's portfolio
 * rail, the /work index and every /work/[slug] case study. Copy is Mohamad's
 * own or drafted from the project files; add a project by appending here.
 */

export type Discipline = "Campaigns" | "Websites" | "Packaging" | "Identity";

export interface ProjectImage {
  src: string;
  alt: string;
  width: number;
  height: number;
  /** When set, the gallery plays this clip with `src` as its poster. */
  video?: string;
  /** Gallery section (e.g. a channel) — consecutive images sharing one are titled together. */
  group?: string;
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
      "Seasonal retail campaigns for NAR’s dispensaries in Michigan, Ohio and New Jersey — one idea carried across in-store screens, print, email, paid social, Dutchie menus, the app and the website. Ten pieces from each channel.",
    role: "Campaign design · Art direction",
    client: "NAR",
    channels: "In-store TV · Print · Email · App & Dutchie banners · Meta ads · Web",
    url: "https://narlifestyle.com",
    featured: true,
    images: [
      { src: "/assets/work/nar/in-store-tv/pluto-pucks-marketing-tv-horizontal-11748-65.webp", group: "In-store TV", alt: "Pluto Pucks live resin launch, in-store TV", width: 1600, height: 900 },
      { src: "/assets/work/nar/in-store-tv/inkster-green-wednesday-vendor-day-tv-horizontal-11551-20.webp", group: "In-store TV", alt: "Green Wednesday vendor day — Inkster, in-store TV", width: 1600, height: 900 },
      { src: "/assets/work/nar/in-store-tv/monroe-green-wednesday-vendor-lineup-tv-horizontal-11553-115.webp", group: "In-store TV", alt: "Green Wednesday vendor lineup — Monroe, in-store TV", width: 1600, height: 900 },
      { src: "/assets/work/nar/in-store-tv/monroe-updated-bundles-green-wednesday-tv-horizontal-11646-278.webp", group: "In-store TV", alt: "Green Wednesday bundles — Monroe, in-store TV", width: 1600, height: 900 },
      { src: "/assets/work/nar/in-store-tv/monroe-weekly-deal-highlight-11-30-26-12-13-26-tv-horizontal-11712-3283.webp", group: "In-store TV", alt: "Weekly deals, Nov 30 – Dec 13 — Monroe, in-store TV", width: 1600, height: 900 },
      { src: "/assets/work/nar/in-store-tv/nar-inkster-food-truck-on-site-tv-horizontal-11539-5746.webp", group: "In-store TV", alt: "Food truck on site — Inkster, in-store TV", width: 1600, height: 900 },
      { src: "/assets/work/nar/in-store-tv/nar-inkster-weekly-deals-11-30-26-12-13-26-tv-horizontal-11756-9.webp", group: "In-store TV", alt: "Weekly deals, Nov 30 – Dec 13 — Inkster, in-store TV", width: 1600, height: 900 },
      { src: "/assets/work/nar/in-store-tv/ohio-narlifestyle-com-marketing-tv-horizontal-11733-231.webp", group: "In-store TV", alt: "Narlifestyle.com launch — Ohio, in-store TV", width: 1600, height: 900 },
      { src: "/assets/work/nar/in-store-tv/monroe-holiday-bundles-tv-horizontal-11736-775.webp", group: "In-store TV", alt: "Merry & Bright holiday bundles — Monroe, in-store TV", width: 1600, height: 900 },
      { src: "/assets/work/nar/in-store-tv/monroe-inkster-power-hour-happy-hour-holiday-edition-tv-hori-11710-616.webp", group: "In-store TV", alt: "Power Hour & Happy Hour, holiday edition — Monroe & Inkster, in-store TV", width: 1600, height: 900 },
      { src: "/assets/work/nar/print/inkster-green-wednesday-vendor-day-8-5in-x-11in-96ppi-11551-44.webp", group: "Print", alt: "Green Wednesday vendor day — Inkster, 8.5 × 11 flyer", width: 816, height: 1056 },
      { src: "/assets/work/nar/print/mobile-app-narcade-gw-bf-cm-game-8-5in-x-11in-96ppi-11562-549.webp", group: "Print", alt: "“Welcome to the Narcade” app game, 8.5 × 11 flyer", width: 816, height: 1056 },
      { src: "/assets/work/nar/print/monroe-green-wednesday-vendor-lineup-8-5in-x-11in-96ppi-11553-140.webp", group: "Print", alt: "Green Wednesday vendor lineup — Monroe, 8.5 × 11 flyer", width: 816, height: 1056 },
      { src: "/assets/work/nar/print/monroe-updated-bundles-green-wednesday-8-5in-x-11in-96ppi-11646-303.webp", group: "Print", alt: "Green Wednesday bundles — Monroe, 8.5 × 11 flyer", width: 816, height: 1056 },
      { src: "/assets/work/nar/print/monroe-weekly-deal-highlight-11-30-26-12-13-26-8-5in-x-11in--11712-3985.webp", group: "Print", alt: "Weekly deals, Nov 30 – Dec 13 — Monroe, 8.5 × 11 flyer", width: 816, height: 1056 },
      { src: "/assets/work/nar/print/nar-inkster-food-truck-on-site-8-5in-x-11in-96ppi-11539-5774.webp", group: "Print", alt: "Food truck on site — Inkster, 8.5 × 11 flyer", width: 816, height: 1056 },
      { src: "/assets/work/nar/print/nar-inkster-weekly-deals-11-30-26-12-13-26-8-5in-x-11in-96pp-11756-269.webp", group: "Print", alt: "Weekly deals, Nov 30 – Dec 13 — Inkster, 8.5 × 11 flyer", width: 816, height: 1056 },
      { src: "/assets/work/nar/print/pluto-pucks-marketing-8-5in-x-11in-96ppi-11748-133.webp", group: "Print", alt: "Pluto Pucks live resin launch, 8.5 × 11 flyer", width: 816, height: 1056 },
      { src: "/assets/work/nar/print/monroe-holiday-bundles-8-5in-x-11in-96ppi-11736-820.webp", group: "Print", alt: "Merry & Bright holiday bundles — Monroe, 8.5 × 11 flyer", width: 816, height: 1056 },
      { src: "/assets/work/nar/print/monroe-inkster-power-hour-happy-hour-holiday-edition-8-5in-x-11710-530.webp", group: "Print", alt: "Power Hour & Happy Hour, holiday edition — Monroe & Inkster, 8.5 × 11 flyer", width: 816, height: 1056 },
      { src: "/assets/work/nar/email/inkster-green-wednesday-2026-deals-mail-11539-2174.webp", group: "Email", alt: "Green Wednesday deals — Inkster, email", width: 900, height: 1600 },
      { src: "/assets/work/nar/email/inkster-green-wednesday-vendor-day-mail-11553-74.webp", group: "Email", alt: "Green Wednesday vendor day — Inkster, email", width: 900, height: 1600 },
      { src: "/assets/work/nar/email/monroe-green-wednesday-2026-deals-mail-11534-1560.webp", group: "Email", alt: "Green Wednesday deals — Monroe, email", width: 900, height: 1600 },
      { src: "/assets/work/nar/email/monroe-weekly-deal-highlight-11-16-26-11-24-26-mail-11456-4562.webp", group: "Email", alt: "Weekly deals, Nov 16–24 — Monroe, email", width: 900, height: 1600 },
      { src: "/assets/work/nar/email/monroe-weekly-deal-highlight-11-30-26-12-13-26-mail-11716-5338.webp", group: "Email", alt: "Weekly deals, Nov 30 – Dec 13 — Monroe, email", width: 900, height: 1600 },
      { src: "/assets/work/nar/email/nar-inkster-weekly-deals-11-30-26-12-13-26-mail-11756-113.webp", group: "Email", alt: "Weekly deals, Nov 30 – Dec 13 — Inkster, email", width: 900, height: 1600 },
      { src: "/assets/work/nar/email/nar-inkster-weekly-deals-11-16-26-11-24-26-mail-11504-113.webp", group: "Email", alt: "Weekly deals, Nov 16–24 — Inkster, email", width: 900, height: 1600 },
      { src: "/assets/work/nar/email/ohio-green-wednesday-black-friday-cyber-monday-template-emai-11608-324.webp", group: "Email", alt: "Green Wednesday, Black Friday & Cyber Monday — Ohio, email", width: 960, height: 1080 },
      { src: "/assets/work/nar/email/ohio-narlifestyle-com-marketing-email-11732-117.webp", group: "Email", alt: "Narlifestyle.com launch — Ohio, email", width: 960, height: 1080 },
      { src: "/assets/work/nar/email/monroe-inkster-power-hour-happy-hour-holiday-edition-email-11710-736.webp", group: "Email", alt: "Power Hour & Happy Hour, holiday edition — Monroe & Inkster, email", width: 960, height: 1080 },
      { src: "/assets/work/nar/paid-ads/meta-ad-design-for-nar-40-off-your-first-order-campaign-inst-1955-950.webp", group: "Paid social", alt: "40% off your first order, Meta ad", width: 1080, height: 1434 },
      { src: "/assets/work/nar/paid-ads/meta-ad-design-for-nar-40-off-your-first-order-campaign-inst-1993-211.webp", group: "Paid social", alt: "40% off your first order, Meta ad", width: 1080, height: 1434 },
      { src: "/assets/work/nar/paid-ads/nar-inkster-meta-ads-meta-story-2487-3.webp", group: "Paid social", alt: "Store promotion — Inkster, Meta story", width: 900, height: 1600 },
      { src: "/assets/work/nar/paid-ads/nar-inkster-meta-ads-meta-story-2495-264.webp", group: "Paid social", alt: "Store promotion — Inkster, Meta story", width: 900, height: 1600 },
      { src: "/assets/work/nar/paid-ads/nar-nj-meta-ads-meta-ad-2525-3.webp", group: "Paid social", alt: "Store promotion — New Jersey, Meta ad", width: 1080, height: 1434 },
      { src: "/assets/work/nar/paid-ads/nar-nj-meta-ads-meta-ad-2-2528-161.webp", group: "Paid social", alt: "Store promotion — New Jersey, Meta ad", width: 1080, height: 1434 },
      { src: "/assets/work/nar/paid-ads/ohio-meta-ads-post-1-11770-9.webp", group: "Paid social", alt: "Store promotion — Ohio, Meta ad", width: 1080, height: 1434 },
      { src: "/assets/work/nar/paid-ads/ohio-meta-ads-post-2-11770-10.webp", group: "Paid social", alt: "Store promotion — Ohio, Meta ad", width: 1080, height: 1434 },
      { src: "/assets/work/nar/paid-ads/ounces-available-in-nj-meta-ad-mets-ad-3066-20.webp", group: "Paid social", alt: "Ounces available in New Jersey, Meta ad", width: 1080, height: 1434 },
      { src: "/assets/work/nar/paid-ads/ounces-available-in-nj-meta-ad-mets-ad-3450-2.webp", group: "Paid social", alt: "Ounces available in New Jersey, Meta ad", width: 1080, height: 1434 },
      { src: "/assets/work/nar/dutchie/green-wednesday-mobile-app-banners-dutchie-sale-image-11479-2539.webp", group: "Dutchie menu banners", alt: "Green Wednesday app sale, Dutchie menu banner", width: 765, height: 330 },
      { src: "/assets/work/nar/dutchie/monroe-updated-bundles-green-wednesday-dutchie-banner-11646-317.webp", group: "Dutchie menu banners", alt: "Green Wednesday bundles — Monroe, Dutchie menu banner", width: 1600, height: 534 },
      { src: "/assets/work/nar/dutchie/monroe-weekly-deal-highlight-11-30-26-12-13-26-dutchie-banne-11712-3472.webp", group: "Dutchie menu banners", alt: "Weekly deals, Nov 30 – Dec 13 — Monroe, Dutchie menu banner", width: 1600, height: 534 },
      { src: "/assets/work/nar/dutchie/nar-inkster-weekly-deals-11-30-26-12-13-26-dutchie-11756-217.webp", group: "Dutchie menu banners", alt: "Weekly deals, Nov 30 – Dec 13 — Inkster, Dutchie menu banner", width: 1600, height: 600 },
      { src: "/assets/work/nar/dutchie/nar-inkster-weekly-deals-11-16-26-11-24-26-dutchie-11504-217.webp", group: "Dutchie menu banners", alt: "Weekly deals, Nov 16–24 — Inkster, Dutchie menu banner", width: 1600, height: 600 },
      { src: "/assets/work/nar/dutchie/ohio-green-wednesday-black-friday-cyber-monday-template-duth-11605-123.webp", group: "Dutchie menu banners", alt: "Green Wednesday, Black Friday & Cyber Monday — Ohio, Dutchie menu banner", width: 1600, height: 534 },
      { src: "/assets/work/nar/dutchie/ohio-narlifestyle-com-marketing-dutchie-baner-11732-50.webp", group: "Dutchie menu banners", alt: "Narlifestyle.com launch — Ohio, Dutchie menu banner", width: 1600, height: 534 },
      { src: "/assets/work/nar/dutchie/pluto-pucks-marketing-dutchie-banner-11748-167.webp", group: "Dutchie menu banners", alt: "Pluto Pucks live resin launch, Dutchie menu banner", width: 1600, height: 534 },
      { src: "/assets/work/nar/dutchie/monroe-holiday-bundles-dutchie-banner-11736-843.webp", group: "Dutchie menu banners", alt: "Merry & Bright holiday bundles — Monroe, Dutchie menu banner", width: 1600, height: 534 },
      { src: "/assets/work/nar/dutchie/monroe-inkster-power-hour-happy-hour-holiday-edition-dutchie-11710-645.webp", group: "Dutchie menu banners", alt: "Power Hour & Happy Hour, holiday edition — Monroe & Inkster, Dutchie menu banner", width: 1600, height: 534 },
      { src: "/assets/work/nar/mobile-and-app-banners/green-wednesday-mobile-app-banners-mobile-app-horizontal-ban-11479-2536.webp", group: "App & mobile banners", alt: "Green Wednesday app sale, app banner", width: 1500, height: 864 },
      { src: "/assets/work/nar/mobile-and-app-banners/green-wednesday-mobile-app-banners-mobile-app-horizontal-ban-11511-1580.webp", group: "App & mobile banners", alt: "Green Wednesday app sale, app banner", width: 1500, height: 864 },
      { src: "/assets/work/nar/mobile-and-app-banners/monroe-weekly-deal-highlight-11-16-26-11-24-26-mobile-11454-3799.webp", group: "App & mobile banners", alt: "Weekly deals, Nov 16–24 — Monroe, app banner", width: 800, height: 360 },
      { src: "/assets/work/nar/mobile-and-app-banners/monroe-weekly-deal-highlight-11-30-26-12-13-26-mobile-11712-3823.webp", group: "App & mobile banners", alt: "Weekly deals, Nov 30 – Dec 13 — Monroe, app banner", width: 800, height: 360 },
      { src: "/assets/work/nar/mobile-and-app-banners/nar-inkster-weekly-deals-11-30-26-12-13-26-mobile-11756-61.webp", group: "App & mobile banners", alt: "Weekly deals, Nov 30 – Dec 13 — Inkster, app banner", width: 800, height: 360 },
      { src: "/assets/work/nar/mobile-and-app-banners/nar-inkster-weekly-deals-11-16-26-11-24-26-mobile-11504-61.webp", group: "App & mobile banners", alt: "Weekly deals, Nov 16–24 — Inkster, app banner", width: 800, height: 360 },
      { src: "/assets/work/nar/mobile-and-app-banners/nar-inkster-weekly-deals-11-1-26-11-15-26-mobile-11287-53.webp", group: "App & mobile banners", alt: "Weekly deals, Nov 1–15 — Inkster, app banner", width: 800, height: 360 },
      { src: "/assets/work/nar/mobile-and-app-banners/pluto-pucks-marketing-mobile-app-banner-11748-236.webp", group: "App & mobile banners", alt: "Pluto Pucks live resin launch, app banner", width: 1500, height: 864 },
      { src: "/assets/work/nar/mobile-and-app-banners/deals-for-mount-laurel-nj-nar-store-weedmaps-banner-and-dutc-1986-508.webp", group: "App & mobile banners", alt: "Store deals — Mount Laurel, NJ, app banner", width: 800, height: 360 },
      { src: "/assets/work/nar/mobile-and-app-banners/monroe-inkster-power-hour-happy-hour-holiday-edition-mobile--11710-587.webp", group: "App & mobile banners", alt: "Power Hour & Happy Hour, holiday edition — Monroe & Inkster, app banner", width: 1500, height: 864 },
      { src: "/assets/work/nar/website/nar-meta-ads-landing-page-40-off-first-order-ad-landing-page-2297-7.webp", group: "Website", alt: "Landing page for the 40% off first-order campaign", width: 754, height: 1600 },
      { src: "/assets/work/nar/website/nar-meta-ads-landing-page-40-off-first-order-ad-landing-page-2305-11.webp", group: "Website", alt: "Landing page for the 40% off first-order campaign", width: 775, height: 1600 },
      { src: "/assets/work/nar/category-icons.webp", group: "Website", alt: "Illustrated product-category icons: flower, pre-rolls, edibles, concentrates, tinctures and vaporizers", width: 1560, height: 1040 },
      { src: "/assets/work/nar/website/nar-creatives-website-background-for-bloomz-49-194.webp", group: "Website", alt: "Website hero background", width: 1600, height: 800 },
      { src: "/assets/work/nar/website/website-loyalty-imagery-website-loyalty-imagery-web-loyalty--5240-17.webp", group: "Website", alt: "Loyalty programme tiers", width: 1024, height: 793 },
    ],
  },
  {
    slug: "royale-jewelers",
    name: "Royale Jewelers",
    discipline: "Websites",
    year: "2026",
    summary:
      "An editorial site for a family jeweller in West Covina — a rotating constellation of pieces on the hero, collection stories and a ring carousel that turns each setting in the light.",
    role: "Web design · Art direction",
    client: "Royale Jewelers",
    url: "https://royale-jewelers-preview.netlify.app",
    video: "/assets/work/royale-jewelers/scroll.mp4",
    featured: true,
    images: [
      { src: "/assets/work/royale-jewelers/poster.webp", alt: "Royale Jewelers hero — “Fine jewelry for every milestone”", width: 1440, height: 900 },
      { src: "/assets/work/royale-jewelers/section-1.webp", alt: "Four collections, endless stories", width: 1280, height: 800 },
      { src: "/assets/work/royale-jewelers/section-2.webp", alt: "Solace collection ring carousel", width: 1280, height: 800 },
      { src: "/assets/work/royale-jewelers/section-3.webp", alt: "Verdant collection ring carousel", width: 1280, height: 800 },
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
    slug: "chris-ayotte",
    name: "Chris Ayotte",
    discipline: "Websites",
    year: "2026",
    summary:
      "A stage-curtain website for singer and impressionist Chris Ayotte — the set list, the voices he does, an upcoming-shows marquee and a booking form.",
    role: "Web design · Art direction",
    client: "Chris Ayotte",
    url: "https://chrisayotte.netlify.app",
    video: "/assets/work/chris-ayotte/scroll.mp4",
    featured: true,
    images: [
      { src: "/assets/work/chris-ayotte/poster.webp", alt: "Chris Ayotte hero — “An evening with Chris Ayotte”", width: 1440, height: 900 },
      { src: "/assets/work/chris-ayotte/section-1.webp", alt: "The set list and the voices", width: 1280, height: 800 },
      { src: "/assets/work/chris-ayotte/section-2.webp", alt: "“On the marquee” upcoming shows", width: 1280, height: 800 },
      { src: "/assets/work/chris-ayotte/section-3.webp", alt: "Upcoming show card on the marquee", width: 1280, height: 800 },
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
    slug: "sweattent",
    name: "Sweat Tent",
    discipline: "Websites",
    summary:
      "A Shopify storefront design for Sweat Tent’s portable sauna — home, product, benefits, setup guide, cart and help centre, designed desktop and mobile in Figma.",
    role: "E-commerce web design · Figma prototype",
    client: "Sweat Tent",
    channels: "Shopify storefront · Desktop & mobile",
    video: "/assets/work/sweattent/scroll.mp4",
    featured: true,
    images: [
      { src: "/assets/work/sweattent/poster.webp", alt: "Sweat Tent home — “The most portable and powerful sauna”", width: 1440, height: 900 },
      { src: "/assets/work/sweattent/home-ritual.webp", alt: "“The ultimate wellness ritual” benefits section", width: 1440, height: 1000 },
      { src: "/assets/work/sweattent/product.webp", alt: "Product page with essentials add-ons", width: 1440, height: 1100 },
      { src: "/assets/work/sweattent/mobile-pair.webp", alt: "Home and benefits pages on mobile", width: 1800, height: 1460 },
      { src: "/assets/work/sweattent/product-detail.webp", alt: "Customer reviews on the product page", width: 1440, height: 1100 },
      { src: "/assets/work/sweattent/learn.webp", alt: "Setup guide with line illustrations", width: 1440, height: 1100 },
      { src: "/assets/work/sweattent/checkout.webp", alt: "Cart with add-on essentials and express checkout", width: 1440, height: 1100 },
      { src: "/assets/work/sweattent/support.webp", alt: "Help centre", width: 1440, height: 1100 },
    ],
  },
  {
    slug: "trusmoke",
    name: "TruSmoke",
    discipline: "Packaging",
    year: "2026",
    summary:
      "A new wordmark, flower-bag packaging and launch marketing for TruSmoke — ice-monochrome and holographic bag directions, an eight-colour wordmark system and a retail rollout across NAR’s screens, menus, email and print.",
    role: "Wordmark · Packaging design · Retail marketing",
    client: "TruSmoke",
    channels: "Retail packaging · In-store TV · Dutchie · Email · Print · App",
    images: [
      { src: "/assets/work/trusmoke/front-c.webp", group: "Packaging", alt: "TruSmoke flower bag, Front C — rainbow holographic, stacked wordmark", width: 1000, height: 1112 },
      { src: "/assets/work/trusmoke/front-a.webp", group: "Packaging", alt: "TruSmoke flower bag, Front A — ice monochrome, simplified", width: 1000, height: 1112 },
      { src: "/assets/work/trusmoke/front-b.webp", group: "Packaging", alt: "TruSmoke flower bag, Front B — ice monochrome, one-line wordmark", width: 1000, height: 1112 },
      { src: "/assets/work/trusmoke/front-d.webp", group: "Packaging", alt: "TruSmoke flower bag, Front D — rainbow holographic, bigger mark", width: 1000, height: 1112 },
      { src: "/assets/work/trusmoke/back-c.webp", group: "Packaging", alt: "TruSmoke flower bag, Back C — ice monochrome dragon illustration", width: 1000, height: 1112 },
      { src: "/assets/work/trusmoke/back-d.webp", group: "Packaging", alt: "TruSmoke flower bag, Back D — violet holographic dragon illustration", width: 1000, height: 1112 },
      { src: "/assets/work/trusmoke/back-a.webp", group: "Packaging", alt: "TruSmoke flower bag, Back A — ice monochrome with legal panel", width: 1000, height: 1112 },
      { src: "/assets/work/trusmoke/back-b.webp", group: "Packaging", alt: "TruSmoke flower bag, Back B — rainbow holographic with legal panel", width: 1000, height: 1112 },
      { src: "/assets/work/trusmoke/wordmark-hero.webp", group: "The new wordmark", alt: "The new TruSmoke wordmark in Deep Ink", width: 1600, height: 900 },
      { src: "/assets/work/trusmoke/wordmark-colourways.webp", group: "The new wordmark", alt: "Wordmark colourways — Deep Ink, Deep Teal, Slate, Violet, Cyan, Sage, Silver and Mist", width: 1600, height: 1200 },
      { src: "/assets/work/trusmoke/marketing/new-trusmoke-marketing-tv-horizontal-11765-643.webp", group: "Retail launch", alt: "‘Home of TruSmoke Cannabis’ menu screen for in-store TV", width: 1600, height: 900 },
      { src: "/assets/work/trusmoke/marketing/new-trusmoke-marketing-8-2in-x-12in-96ppi-11765-549.webp", group: "Retail launch", alt: "TruSmoke product menu, 8.2 × 12 print", width: 787, height: 1152 },
      { src: "/assets/work/trusmoke/marketing/new-trusmoke-marketing-mail-11765-747.webp", group: "Retail launch", alt: "TruSmoke launch email", width: 900, height: 1600 },
      { src: "/assets/work/trusmoke/marketing/new-trusmoke-marketing-dutchie-11765-799.webp", group: "Retail launch", alt: "TruSmoke Dutchie menu banner", width: 1600, height: 600 },
      { src: "/assets/work/trusmoke/marketing/new-trusmoke-marketing-mobile-11765-695.webp", group: "Retail launch", alt: "TruSmoke app banner", width: 800, height: 360 },
    ],
  },
  {
    slug: "ipsychcare",
    name: "Integrative Psychological Care",
    discipline: "Websites",
    year: "2026",
    summary:
      "A calm, warm website for a therapy practice in Birmingham and Dearborn — a breathing hero, goal-based paths into therapy, the clinical team, locations and insurance.",
    role: "Web design · Content structure",
    client: "Integrative Psychological Care",
    url: "https://ipsychcare.com",
    video: "/assets/work/ipsychcare/scroll.mp4",
    images: [
      { src: "/assets/work/ipsychcare/poster.webp", alt: "Integrative Psychological Care hero with the breathing card", width: 1440, height: 900 },
      { src: "/assets/work/ipsychcare/section-1.webp", alt: "Therapy paths by goal and the clinical team", width: 1280, height: 800 },
      { src: "/assets/work/ipsychcare/section-2.webp", alt: "“Progress can be quiet, practical and deeply meaningful”", width: 1280, height: 800 },
      { src: "/assets/work/ipsychcare/section-3.webp", alt: "Insurance and coverage options", width: 1280, height: 800 },
    ],
  },
  {
    slug: "medina-labs",
    name: "Medina Labs",
    discipline: "Identity",
    summary:
      "An identity for Medina Labs — an M monogram cut with a well, primary and stacked lockups, and the explorations that got there.",
    role: "Logo & identity design",
    client: "Medina Labs",
    channels: "Mark · Lockups · Explorations",
    images: [
      { src: "/assets/work/medina-labs/ml-lockup-1.webp", alt: "Medina Labs primary lockup", width: 1600, height: 1000 },
      { src: "/assets/work/medina-labs/ml-mark.webp", alt: "The M monogram with the well cut-out", width: 1600, height: 1000 },
      { src: "/assets/work/medina-labs/ml-logo-6-0.webp", alt: "Stacked lockup", width: 1600, height: 1000 },
      { src: "/assets/work/medina-labs/ml-lockup-2.webp", alt: "Horizontal lockup", width: 1600, height: 1000 },
      { src: "/assets/work/medina-labs/ml-well-explo-1.webp", alt: "Monogram explorations", width: 1280, height: 720 },
      { src: "/assets/work/medina-labs/ml-well-explo-2.webp", alt: "Well-form explorations", width: 1280, height: 720 },
      { src: "/assets/work/medina-labs/ml-logo-a.webp", alt: "Early direction A — blossom mark", width: 1600, height: 1000 },
      { src: "/assets/work/medina-labs/ml-logo-b.webp", alt: "Early direction B — signal mark", width: 1600, height: 1000 },
    ],
  },
  {
    slug: "hwd-offers",
    name: "The Ribeye Royale",
    discipline: "Websites",
    year: "2026",
    summary:
      "A paid-traffic landing page for HalalWorldDepot’s 15-steak ribeye box — countdown, price anchor, UGC video proof and a single checkout link built for Meta and Google ads.",
    role: "Landing page design · Offer & copy",
    client: "HalalWorldDepot",
    channels: "Meta & Google ad traffic",
    url: "https://hwdoffers.netlify.app",
    video: "/assets/work/hwd-offers/scroll.mp4",
    images: [
      { src: "/assets/work/hwd-offers/poster.webp", alt: "The Ribeye Royale hero — “Never buy ribeye from the grocery store again”", width: 1440, height: 900 },
      { src: "/assets/work/hwd-offers/section-1.webp", alt: "UGC proof — “This is what 15 steaks turns into”", width: 1280, height: 800 },
      { src: "/assets/work/hwd-offers/section-2.webp", alt: "Price comparison — “Stop overpaying for premium ribeye”", width: 1280, height: 800 },
      { src: "/assets/work/hwd-offers/section-3.webp", alt: "Reviews and the order call to action", width: 1280, height: 800 },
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

export const disciplines: Discipline[] = ["Campaigns", "Websites", "Packaging", "Identity"];

export const featuredProjects = projects.filter((p) => p.featured);

export const getProject = (slug: string) => projects.find((p) => p.slug === slug);

/** The project after `slug`, wrapping — the case study's "next project" link. */
export const nextProject = (slug: string) => {
  const i = projects.findIndex((p) => p.slug === slug);
  return projects[(i + 1) % projects.length];
};

/** "Campaigns · 2026", or just the discipline when the year isn’t recorded. */
export const projectMeta = (p: Project) => (p.year ? `${p.discipline} · ${p.year}` : p.discipline);
