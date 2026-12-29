import type { MetadataRoute } from "next";
import { TAB_IDS, TAB_PATHS } from "@/lib/routes";
import { SITE_URL } from "@/lib/seo";
import { getPublishedAt } from "@/lib/store";

// Rendered per request: on Vercel the prerendered copy is not refreshed by a content
// save, which left lastmod stuck at the value from the last deploy.
export const dynamic = "force-dynamic";

// Built from the public section list only, so a private route can't slip in.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const lastModified = (await getPublishedAt()) ?? undefined;
  return ["/", ...TAB_IDS.map((id) => TAB_PATHS[id])].map((path) => ({ url: `${SITE_URL}${path}`, lastModified }));
}
