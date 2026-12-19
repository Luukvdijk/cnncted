import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";

// Pages still carry noindex while this is a concept; remove that in the layout at launch.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
