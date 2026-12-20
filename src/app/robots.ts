import type { MetadataRoute } from "next";
import { siteOrigin } from "@/catalog/seo";
export const dynamic = "force-dynamic";
export default function robots(): MetadataRoute.Robots {
  // No public release has been authorized.
  return {
    rules: { userAgent: "*", disallow: "/" },
    sitemap: siteOrigin() + "/sitemap.xml",
  };
}
