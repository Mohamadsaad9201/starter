// 📖 Docs: obsidian/frontend/components/common.md

/**
 * The footer, transcribed from Get Layers — 1556:753.
 *
 * The file draws it as text; here it is a working footer, so every item is a
 * link and the e-mail line is a form. The four shop links point where the
 * collections block already points; the rest are `#` until those pages exist.
 */

export interface FooterLink {
  label: string;
  href: string;
}

export interface FooterColumn {
  title: string;
  links: FooterLink[];
}

export const footerColumns: FooterColumn[] = [
  {
    title: "Shop",
    links: [
      { label: "Rings", href: "#collections" },
      { label: "Necklaces", href: "#collections" },
      { label: "Earrings", href: "#collections" },
      { label: "Bracelets", href: "#collections" },
    ],
  },
  {
    title: "Royale",
    links: [
      { label: "Bridal", href: "#featured" },
      { label: "Custom Design", href: "#visit" },
      { label: "About", href: "#about" },
    ],
  },
  {
    title: "Visit",
    links: [
      { label: "609 Plaza Dr", href: "https://maps.google.com/?q=609+Plaza+Dr,+West+Covina,+CA+91790" },
      { label: "West Covina, CA", href: "https://maps.google.com/?q=609+Plaza+Dr,+West+Covina,+CA+91790" },
      { label: "(626) 813-3900", href: "tel:+16268133900" },
    ],
  },
];

export const footerSubscribe = {
  note: "New arrivals, bridal events & store news from Royale Jewelers.",
  placeholder: "Your e-mail",
  submit: "Subscribe",
} as const;

export const footerLegal: FooterLink[] = [
  { label: "Privacy Policy", href: "#" },
  { label: "Terms & Conditions", href: "#" },
];

export const footerSocial: FooterLink[] = [
  { label: "Instagram", href: "#" },
  { label: "TikTok", href: "#" },
];


export const footerRights = "Royale Jewelers 2026. All rights reserved";
