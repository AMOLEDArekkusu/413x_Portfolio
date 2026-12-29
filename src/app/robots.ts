import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";

// Everything public is crawlable by search and AI bots alike. Private routes are
// deliberately not listed here: this file is public, so a Disallow line would
// advertise them, and it would also stop crawlers from fetching the page and
// seeing its noindex. They are kept out of indexes by headers + meta tags.
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/" }, sitemap: `${SITE_URL}/sitemap.xml` };
}
