import type { Metadata } from "next";

/**
 * Origin of the site, without a trailing slash. Set `SITE_URL` in Vercel; defaults to production.
 * The bare cnnctedmedia.com 308-redirects to www in Vercel, so it is mapped to www here: link
 * previews (WhatsApp, LinkedIn) often skip og:image behind a redirect, and canonicals must not redirect.
 */
export const SITE_URL = (process.env.SITE_URL || "https://www.cnnctedmedia.com")
  .replace(/\/+$/, "")
  .replace("://cnnctedmedia.com", "://www.cnnctedmedia.com");

/** Title, description, canonical, Open Graph and Twitter for one page, from one place. */
export function pageMeta({
  path,
  title,
  description,
  image,
}: {
  /** Path after the origin, e.g. "/en/work". */
  path: string;
  /** Page title without the brand; the layout template adds "| Cnncted". Omit for the home page. */
  title?: string;
  description: string;
  /** Image path under public/, 1200 x 630. */
  image: string;
}): Metadata {
  const full = title ? `${title} | Cnncted` : "Cnncted | Creative marketing agency, Amsterdam";
  return {
    ...(title ? { title } : {}),
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      siteName: "Cnncted",
      locale: "en_GB",
      url: path,
      title: full,
      description,
      images: [{ url: image, width: 1200, height: 630, alt: full }],
    },
    twitter: { card: "summary_large_image", title: full, description, images: [image] },
  };
}

/** Serialised JSON-LD for a <script type="application/ld+json">. */
export function jsonLd(data: object) {
  return { __html: JSON.stringify(data).replace(/</g, "\\u003c") };
}
