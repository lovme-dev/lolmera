export interface CountryGuide {
  country: string;
  lang: string;
  dir: "rtl" | "ltr";
  slug: string;
  metaTitle: string;
  metaDescription: string;
  keywords: string[];
  h1: string;
  excerpt: string;
  intro: string[];
  sections: { h2: string; paragraphs: string[]; steps?: string[] }[];
  faqs: { q: string; a: string }[];
  ctaText: string;
  published: string;
}

const modules = import.meta.glob<CountryGuide>("./*.json", { eager: true, import: "default" });

export const COUNTRY_GUIDES: CountryGuide[] = Object.values(modules).sort((a, b) =>
  a.country.localeCompare(b.country),
);

export const guidePath = (g: CountryGuide) => `/blog/${g.country.toLowerCase()}/${g.slug}`;

export const findGuide = (cc?: string, slug?: string) =>
  COUNTRY_GUIDES.find((g) => g.country.toLowerCase() === cc?.toLowerCase() && g.slug === slug);
