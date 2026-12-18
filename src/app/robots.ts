import type { MetadataRoute } from "next";

// Pages still carry noindex while this is a concept; remove that in the layout at launch.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: "https://cnncted.luukvandijk.com/sitemap.xml",
  };
}
