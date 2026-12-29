import type { TabId } from "@/components/shell/tabs";

/** Public URL of every section. "/" is the desktop / home screen itself. */
export const TAB_PATHS: Record<TabId, string> = {
  dashboard: "/overview",
  projects: "/projects",
  skills: "/skills",
  academic: "/about",
  experience: "/experience",
  achievements: "/achievements",
  elsewhere: "/contact",
};

export const TAB_IDS = Object.keys(TAB_PATHS) as TabId[];

export const tabFromPath = (path: string): TabId | null => TAB_IDS.find((id) => TAB_PATHS[id] === path) ?? null;

/** Stable in-page anchor for an item, e.g. a project title. */
export const slugify = (s: string) =>
  s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
