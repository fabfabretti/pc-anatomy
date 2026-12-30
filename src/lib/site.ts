// Central site-wide identity and configuration used by metadata, structured
// data, sitemaps, robots, and Open Graph. Keep every URL and name in sync here.

// The production domain is injected at build time. Set NEXT_PUBLIC_SITE_URL
// in your environment (or .env.local) to override it, e.g.
// NEXT_PUBLIC_SITE_URL=https://pc-anatomy.brickshow.site
export const SITE_URL: string = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://fabfabretti.github.io/pc-anatomy"
).replace(/\/+$/, "");

// Subpath used by GitHub Pages project sites; must match basePath in next.config.ts.
export const BASE_PATH = "/pc-anatomy";

// Prefixes root-relative static assets so they resolve when hosted under BASE_PATH.
export function assetUrl(path: string): string {
  return path.startsWith("http") || path.startsWith(BASE_PATH) ? path : `${BASE_PATH}${path}`;
}

export const SITE_NAME = "PC Anatomy";
export const SITE_TITLE = "Computer Anatomy in 3D: Explore PC Parts | PC Anatomy";
export const SITE_DESCRIPTION =
  "Explore a 3D computer anatomy model and learn what PC components do and how they work together.";
export const SITE_LANGUAGE = "en";

// Public project repository (open source).
export const GITHUB_URL = "https://github.com/brickshow/pc-anatomy";

// Real dates derived from the repository history. The component library was
// first published on 2026-08-06; the site was last revised when the SEO
// system shipped. Used only where Schema.org requires a publication date.
export const SITE_PUBLISHED_DATE = "2026-08-11";
export const SITE_REVISED_DATE = "2026-11-12";

// Absolute URL helper for canonical/OG/JSON-LD references.
export function absoluteUrl(path = "/"): string {
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}
