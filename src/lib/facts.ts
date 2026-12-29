// Plain-language facts derived from the content. One source for the About page's
// Q&A, page metadata, JSON-LD and /llms.txt, so names and claims always agree.

import type { PublicContent } from "@/content/public";
import type { Profile, WorkExperience } from "@/content/types";
import { formatPeriod, tidyOrg } from "@/lib/resumeFormat";

/** "YAP YU JIE" → "Yap Yu Jie"; mixed-case names are left alone. */
export const properName = (name: string) =>
  name === name.toUpperCase() ? name.toLowerCase().replace(/(^|[\s'-])\p{L}/gu, (c) => c.toUpperCase()) : name;

/** "Yap Yu Jie (Alex Yap)" */
export const fullName = ({ name, alias }: Profile) => {
  const n = properName(name.trim());
  return alias.trim() && alias.trim() !== n ? `${n} (${alias.trim()})` : n;
};

export const jobLine = (w: WorkExperience) => {
  const when = formatPeriod(w.period);
  return `${w.role.trim()}, ${tidyOrg(w.company)}${when ? ` (${when})` : ""}`;
};

export const webSocials = (c: PublicContent) => c.socials.filter((s) => /^https?:\/\//i.test(s.href));

export type Fact = { q: string; a: string };

export function facts(c: PublicContent): Fact[] {
  const { profile } = c;
  const who = profile.alias || properName(profile.name);
  const linkedin = webSocials(c).find((s) => /linkedin/i.test(s.href));
  return [
    { q: `Who is ${fullName(profile)}?`, a: profile.lead },
    {
      q: `What has ${who} built?`,
      a: c.projects.map((p) => `${p.title} (${[p.tag, p.status.toLowerCase()].filter(Boolean).join(", ")})`).join("; "),
    },
    {
      q: `What is ${who}'s tech stack?`,
      a: c.skillGroups.map((g) => `${g.category}: ${g.items.join(", ")}`).join(". "),
    },
    { q: `Where has ${who} worked?`, a: c.workExperience.map(jobLine).join("; ") },
    {
      q: `How do I contact or hire ${who}?`,
      a: `Email ${profile.email}${linkedin ? ` or message on LinkedIn: ${linkedin.href}` : ""}.`,
    },
  ].filter((f) => f.a.trim());
}
