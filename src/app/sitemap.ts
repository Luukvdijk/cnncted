import type { MetadataRoute } from "next";
import { getDictionary, locales } from "@/content";

const base = "https://cnncted.luukvandijk.com";

export default function sitemap(): MetadataRoute.Sitemap {
  return locales.flatMap((lang) => {
    const t = getDictionary(lang);
    const pages = ["", "/work", "/about", "/contact", ...t.cases.map((c) => `/work/${c.slug}`)];
    return pages.map((p) => ({ url: `${base}/${lang}${p}` }));
  });
}
