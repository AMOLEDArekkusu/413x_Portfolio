import { hasEvidence, type Education, type PortfolioContent } from "./types";

/**
 * What visitors (and crawlers) may receive. Everything passed to a client
 * component is readable in the page source, so resume-only fields — phone, home
 * location, target job, tailored summary — must never get past this point.
 */
export type PublicContent = Omit<PortfolioContent, "resume"> & { education: Education[] };

/** Copy of `o` without `keys` (dropped entirely, so not even the key name is serialized). */
function omit<T extends object, K extends keyof T>(o: T, ...keys: K[]): Omit<T, K> {
  const copy = { ...o };
  for (const k of keys) delete copy[k];
  return copy;
}

export function toPublicContent({ resume, ...content }: PortfolioContent): PublicContent {
  return {
    ...content,
    projects: content.projects.map((p) => omit(p, "includeInPdf", "resumeSummary")),
    achievements: content.achievements.filter(hasEvidence).map((a) => omit(a, "includeInPdf", "education")),
    skillGroups: content.skillGroups.map((g) => omit(g, "includeInPdf")),
    education: resume.education.filter((e) => e.degree.trim() || e.institution.trim()),
  };
}
