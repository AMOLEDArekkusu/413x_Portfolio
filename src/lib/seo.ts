import type { Metadata } from "next";
import type { TabId } from "@/components/shell/tabs";
import type { PublicContent } from "@/content/public";
import { facts, fullName, jobLine, properName, webSocials } from "@/lib/facts";
import { TAB_PATHS, slugify } from "@/lib/routes";

/** Production origin. Preview deployments keep it, so their canonicals point at the real site. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://413x-portfolio.vercel.app").replace(/\/$/, "");
export const SITE_NAME = "413x Portfolio";
const TAGLINE = "Wireless Systems & Builder";

export type PageId = "home" | TabId;
export const pagePath = (page: PageId) => (page === "home" ? "/" : TAB_PATHS[page]);
const abs = (path: string) => new URL(path, SITE_URL).toString();

/** Cuts at a word boundary so descriptions aren't chopped mid-word in results. */
function clip(text: string, max = 160) {
  const s = text.replace(/\s+/g, " ").trim();
  if (s.length <= max) return s;
  return `${s.slice(0, s.lastIndexOf(" ", max - 1)).replace(/[\s,;:.—-]+$/, "")}…`;
}

export function pageText(c: PublicContent, page: PageId): { title: string; description: string } {
  const who = c.profile.alias || properName(c.profile.name);
  const heading = (label: string) => `${label} — ${fullName(c.profile)}`;
  switch (page) {
    case "home":
      return { title: `${fullName(c.profile)} — ${TAGLINE}`, description: c.profile.lead };
    case "dashboard":
      return {
        title: heading("Overview"),
        description: `${who} at a glance: ${c.profile.role}. Featured project: ${c.projects[0]?.title ?? "see projects"}. Key stats and primary tech stack.`,
      };
    case "projects":
      return { title: heading("Projects"), description: `Projects by ${who}: ${c.projects.map((p) => p.title).join("; ")}.` };
    case "skills":
      return {
        title: heading("Skills"),
        description: `${who}'s technical skills: ${c.skillGroups.map((g) => `${g.category} (${g.items.slice(0, 3).join(", ")})`).join("; ")}.`,
      };
    case "academic":
      return { title: heading("About"), description: c.about.paragraphs[0] || c.profile.lead };
    case "experience":
      return { title: heading("Experience"), description: `Work experience of ${who}: ${c.workExperience.map(jobLine).join("; ")}.` };
    case "achievements":
      return {
        title: heading("Achievements"),
        description: `Competitions, hackathons and awards of ${who}, with evidence: ${c.achievements.map((a) => a.title).join("; ")}.`,
      };
    case "elsewhere":
      return {
        title: heading("Contact"),
        description: `Contact ${who} by email at ${c.profile.email}, or on ${webSocials(c).map((s) => s.name).join(", ")}.`,
      };
  }
}

export function pageMetadata(c: PublicContent, page: PageId): Metadata {
  const { title, description: long } = pageText(c, page);
  const description = clip(long);
  const { name, alias, handle } = c.profile;
  const topics =
    page === "projects"
      ? c.projects.flatMap((p) => [p.title, ...p.pills])
      : page === "experience"
        ? c.workExperience.map((w) => w.role)
        : page === "achievements"
          ? c.achievements.map((a) => a.title)
          : c.skillGroups.flatMap((g) => g.items);
  const image = { url: "/og.png", width: 1200, height: 630, alt: `${fullName(c.profile)} — ${SITE_NAME}` };
  return {
    metadataBase: new URL(SITE_URL),
    title,
    description,
    keywords: [...new Set([properName(name), alias, handle, ...topics])].filter(Boolean).slice(0, 20),
    authors: [{ name: properName(name), url: SITE_URL }],
    alternates: { canonical: pagePath(page) },
    openGraph: {
      title,
      description,
      url: pagePath(page),
      siteName: SITE_NAME,
      locale: "en_US",
      type: page === "home" || page === "academic" ? "profile" : "website",
      images: [image],
    },
    twitter: { card: "summary_large_image", title, description, images: [image] },
    robots: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  };
}

// ---------------------------------------------------------------------------
// JSON-LD
// ---------------------------------------------------------------------------

const PERSON = `${SITE_URL}/#person`;
const WEBSITE = `${SITE_URL}/#website`;

export function pageJsonLd(c: PublicContent, page: PageId) {
  const { profile } = c;
  const { title, description } = pageText(c, page);
  const url = abs(pagePath(page));

  const graph: object[] = [
    {
      "@type": "Person",
      "@id": PERSON,
      name: properName(profile.name),
      alternateName: [profile.alias, profile.handle].filter(Boolean),
      url: abs("/"),
      jobTitle: profile.role,
      description: profile.lead,
      email: `mailto:${profile.email}`,
      sameAs: webSocials(c).map((s) => s.href),
      knowsAbout: [...new Set(c.skillGroups.flatMap((g) => g.items))],
      alumniOf: c.education
        .filter((e) => e.institution.trim())
        .map((e) => ({ "@type": "CollegeOrUniversity", name: e.institution.trim() })),
    },
    {
      "@type": "WebSite",
      "@id": WEBSITE,
      name: SITE_NAME,
      url: abs("/"),
      description: profile.lead,
      inLanguage: "en",
      publisher: { "@id": PERSON },
    },
    {
      "@type":
        page === "home" || page === "academic"
          ? "ProfilePage"
          : page === "elsewhere"
            ? "ContactPage"
            : page === "projects"
              ? "CollectionPage"
              : "WebPage",
      "@id": `${url}#webpage`,
      url,
      name: title,
      description,
      isPartOf: { "@id": WEBSITE },
      about: { "@id": PERSON },
      mainEntity: { "@id": page === "projects" ? `${url}#list` : PERSON },
    },
  ];

  if (page === "projects") {
    graph.push({
      "@type": "ItemList",
      "@id": `${url}#list`,
      name: `Projects by ${fullName(profile)}`,
      numberOfItems: c.projects.length,
      itemListElement: c.projects.map((p, i) => ({
        "@type": "ListItem",
        position: i + 1,
        item: {
          "@type": "CreativeWork",
          "@id": `${url}#${slugify(p.title)}`,
          url: `${url}#${slugify(p.title)}`,
          name: p.title,
          description: p.description,
          genre: p.tag || undefined,
          keywords: p.pills.join(", ") || undefined,
          creativeWorkStatus: p.status,
          creator: { "@id": PERSON },
          associatedMedia: p.attachments?.length
            ? p.attachments.map((f) => ({ "@type": "MediaObject", name: f.label || p.title, contentUrl: abs(f.url) }))
            : undefined,
        },
      })),
    });
  }

  if (page !== "home") {
    graph.push({
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: SITE_NAME, item: abs("/") },
        { "@type": "ListItem", position: 2, name: title.split(" — ")[0], item: url },
      ],
    });
  }

  return { "@context": "https://schema.org", "@graph": graph };
}

// ---------------------------------------------------------------------------
// /llms.txt (https://llmstxt.org)
// ---------------------------------------------------------------------------

export function llmsTxt(c: PublicContent): string {
  const { profile } = c;
  const one = (s: string) => s.replace(/\s+/g, " ").trim();
  const link = (label: string, url: string, note?: string) => `- [${label}](${url})${note ? `: ${one(note)}` : ""}`;

  const blocks = [
    `# ${fullName(profile)} — ${SITE_NAME}`,
    `> ${one(profile.lead)}`,
    [
      `- Name: ${properName(profile.name)}`,
      `- Also known as: ${[profile.alias, profile.handle].filter(Boolean).join(", ")}`,
      `- Role: ${profile.role}`,
      ...c.education.map((e) => `- Education: ${[e.degree, e.institution, e.period].map(one).filter(Boolean).join(", ")}`),
      ...c.skillGroups.map((g) => `- Skills, ${g.category}: ${g.items.join(", ")}`),
    ].join("\n"),
    ...c.about.paragraphs.map(one),
    `## Projects\n\n${c.projects
      .map((p) =>
        link(
          p.title,
          `${abs(TAB_PATHS.projects)}#${slugify(p.title)}`,
          [
            `${[p.tag, p.status].filter(Boolean).join(", ")}.`,
            p.description,
            p.problem && `Problem: ${p.problem}`,
            p.solution && `Solution: ${p.solution}`,
            p.pills.length > 0 && `Tech: ${p.pills.join(", ")}.`,
            p.outcome && `Outcome: ${p.outcome}`,
          ]
            .filter(Boolean)
            .join(" "),
        ),
      )
      .join("\n")}`,
    `## Experience\n\n${c.workExperience
      .map((w) => link(jobLine(w), abs(TAB_PATHS.experience), w.bullets.map((b) => b.trim().replace(/([^.!?])$/, "$1.")).join(" ")))
      .join("\n")}`,
    c.achievements.length > 0 &&
      `## Achievements\n\n${c.achievements
        .map((a) => link(a.title, abs(TAB_PATHS.achievements), [a.category, a.result, a.organizer].filter(Boolean).join(", ")))
        .join("\n")}`,
    `## Pages\n\n${(["home", "dashboard", "academic", "skills"] as const)
      .map((p) => link(pageText(c, p).title.split(" — ")[0], abs(pagePath(p)), pageText(c, p).description))
      .join("\n")}`,
    `## Contact\n\n${[
      link("Contact page", abs(TAB_PATHS.elsewhere)),
      link("Email", `mailto:${profile.email}`, profile.email),
      ...webSocials(c).map((s) => link(s.name, s.href, s.handle)),
    ].join("\n")}`,
    `## Common questions\n\n${facts(c).map((f) => `### ${f.q}\n\n${one(f.a)}`).join("\n\n")}`,
  ];
  return `${blocks.filter(Boolean).join("\n\n")}\n`;
}
