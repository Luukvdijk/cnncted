import type { MetadataRoute } from "next";
import { getDictionary, locales } from "@/content";
import { SITE_URL as base } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  return locales.flatMap((lang) => {
    const t = getDictionary(lang);
    const pages = ["", "/work", "/services", "/about", "/contact", ...t.cases.map((c) => `/work/${c.slug}`)];
    return pages.map((p) => ({ url: `${base}/${lang}${p}` }));
  });
}
