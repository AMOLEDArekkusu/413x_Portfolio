// Shape of all editable portfolio content. Stored as one JSON document in
// Redis and edited through /admin. `normalizeContent` is the single gate every
// read and write passes through, so older/partial documents never crash panels.

export const PROJECT_STATUSES = ["In progress", "Complete", "Submitted"] as const;
export type ProjectStatus = (typeof PROJECT_STATUSES)[number];

export type Profile = {
  name: string;
  alias: string;
  handle: string;
  machine: string;
  role: string;
  eyebrow: string;
  headline: string;
  headlineAccent: string;
  headlineTail: string;
  lead: string;
  email: string;
};

export type About = {
  tag: string;
  heading: string;
  paragraphs: string[];
};

export type Course = { code: string; title: string };

/** A downloadable file shown on a project, e.g. FYP slides or report. */
export type Attachment = { label: string; url: string };

export type Project = {
  tag: string;
  title: string;
  description: string;
  /** Optional case-study lines, shown as Problem → Solution → Tech stack → Outcome. */
  problem?: string;
  solution?: string;
  outcome?: string;
  pills: string[];
  status: ProjectStatus;
  attachments?: Attachment[];
  /** Resume PDF only: false hides this project from the PDF (default: shown). */
  includeInPdf?: boolean;
  /** Resume PDF only: short 1–2 line version used instead of the description. */
  resumeSummary?: string;
};

export const ACHIEVEMENT_CATEGORIES = ["Competition", "Hackathon", "Award", "Scholarship", "Other"] as const;
export type AchievementCategory = (typeof ACHIEVEMENT_CATEGORIES)[number];

/** A competition, hackathon or award. Only shown on the site once it has at least one evidence file. */
export type Achievement = {
  title: string;
  category: AchievementCategory;
  /** Outcome, e.g. "Champion", "Finalist", "Participant". */
  result: string;
  organizer: string;
  period: string;
  location?: string;
  description: string;
  /** Proof of participation: certificate, photo, slides… (required to publish). */
  evidence: Attachment[];
  /** Resume PDF only: false hides this achievement from the PDF (default: shown). */
  includeInPdf?: boolean;
  /**
   * Resume PDF only: `educationKey()` of the Education entry to list this under.
   * Unset (or no longer matching) = the standalone "Awards & Competitions" section.
   */
  education?: string;
};

/** Achievements that can be shown publicly (have at least one evidence file). */
export const hasEvidence = (a: Achievement) => a.evidence.some((f) => f.url.trim());

export type Stat = { value: string; label: string };

export type WorkExperience = {
  role: string;
  company: string;
  period: string;
  location?: string;
  bullets: string[];
};

export type Certificate = {
  title: string;
  issuer: string;
  /** Image or PDF URL (field name kept for compatibility with saved content). */
  image: string | null;
};

export type SkillGroup = {
  category: string;
  items: string[];
  certificate?: Certificate;
  /** Resume PDF only: false hides this category from the PDF's Skills (default: shown). */
  includeInPdf?: boolean;
};

export type Social = { icon: string; name: string; handle: string; href: string };

export type Education = {
  degree: string;
  institution: string;
  period: string;
  location?: string;
  /** Extra lines such as CGPA, honours or awards. */
  details: string[];
};

/** Fields used only by the generated ATS resume (PDF), on top of the portfolio content. */
export type Resume = {
  /** Target job title shown under your name; falls back to profile.role. */
  title: string;
  phone: string;
  location: string;
  /** Professional summary; falls back to profile.lead. */
  summary: string;
  education: Education[];
  includeCoursework: boolean;
  includeProjects: boolean;
  /** Whether achievements appear in the PDF at all (standalone section and under education). */
  includeAchievements: boolean;
  /** One line such as "Languages: English, Bahasa Malaysia | Own transport". */
  additionalInfo: string;
  /** Skill categories in the order the PDF lists them; unlisted ones follow. */
  skillOrder: string[];
};

export type PortfolioContent = {
  profile: Profile;
  about: About;
  coursework: Course[];
  projects: Project[];
  stats: Stat[];
  workExperience: WorkExperience[];
  achievements: Achievement[];
  skillGroups: SkillGroup[];
  socials: Social[];
  resume: Resume;
};

// ---------------------------------------------------------------------------
// Normalisation — coerce unknown JSON into a valid PortfolioContent.
// ---------------------------------------------------------------------------

type Obj = Record<string, unknown>;

const isObj = (v: unknown): v is Obj => typeof v === "object" && v !== null && !Array.isArray(v);
const str = (v: unknown, fallback = ""): string => (typeof v === "string" ? v : fallback);
const strList = (v: unknown): string[] =>
  Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : [];
const optBool = (v: unknown): boolean | undefined => (typeof v === "boolean" ? v : undefined);
const list = <T>(v: unknown, fn: (o: Obj) => T): T[] => (Array.isArray(v) ? v.filter(isObj).map(fn) : []);

// Block script URLs; allow http(s), mailto, tel and site-relative links.
const safeHref = (href: string) => (/^\s*(javascript|data|vbscript):/i.test(href) ? "" : href.trim());
const safeImage = (src: string) => (/^(https?:\/\/|\/)/i.test(src.trim()) ? src.trim() : "");

export function normalizeContent(input: unknown, fallback: PortfolioContent): PortfolioContent {
  if (!isObj(input)) return fallback;

  const p = isObj(input.profile) ? input.profile : {};
  const fp = fallback.profile;
  const a = isObj(input.about) ? input.about : {};

  return {
    profile: {
      name: str(p.name, fp.name),
      alias: str(p.alias, fp.alias),
      handle: str(p.handle, fp.handle),
      machine: str(p.machine, fp.machine),
      role: str(p.role, fp.role),
      eyebrow: str(p.eyebrow, fp.eyebrow),
      headline: str(p.headline, fp.headline),
      headlineAccent: str(p.headlineAccent, fp.headlineAccent),
      headlineTail: str(p.headlineTail, fp.headlineTail),
      lead: str(p.lead, fp.lead),
      email: str(p.email, fp.email),
    },
    about: {
      tag: str(a.tag, fallback.about.tag),
      heading: str(a.heading, fallback.about.heading),
      paragraphs: Array.isArray(a.paragraphs) ? strList(a.paragraphs) : fallback.about.paragraphs,
    },
    coursework: Array.isArray(input.coursework)
      ? list(input.coursework, (o) => ({ code: str(o.code), title: str(o.title) }))
      : fallback.coursework,
    projects: Array.isArray(input.projects)
      ? list(input.projects, (o) => ({
          tag: str(o.tag),
          title: str(o.title),
          description: str(o.description),
          problem: str(o.problem) || undefined,
          solution: str(o.solution) || undefined,
          outcome: str(o.outcome) || undefined,
          pills: strList(o.pills),
          status: (PROJECT_STATUSES as readonly string[]).includes(str(o.status))
            ? (o.status as ProjectStatus)
            : "In progress",
          attachments: list(o.attachments, (f) => ({
            label: str(f.label),
            url: safeImage(str(f.url)),
          })).filter((f) => f.url),
          includeInPdf: optBool(o.includeInPdf),
          resumeSummary: str(o.resumeSummary) || undefined,
        }))
      : fallback.projects,
    stats: Array.isArray(input.stats)
      ? list(input.stats, (o) => ({ value: str(o.value), label: str(o.label) }))
      : fallback.stats,
    workExperience: Array.isArray(input.workExperience)
      ? list(input.workExperience, (o) => ({
          role: str(o.role),
          company: str(o.company),
          period: str(o.period),
          location: str(o.location) || undefined,
          bullets: strList(o.bullets),
        }))
      : fallback.workExperience,
    achievements: Array.isArray(input.achievements)
      ? list(input.achievements, (o) => ({
          title: str(o.title),
          category: (ACHIEVEMENT_CATEGORIES as readonly string[]).includes(str(o.category))
            ? (o.category as AchievementCategory)
            : "Competition",
          result: str(o.result),
          organizer: str(o.organizer),
          period: str(o.period),
          location: str(o.location) || undefined,
          description: str(o.description),
          evidence: list(o.evidence, (f) => ({
            label: str(f.label),
            url: safeImage(str(f.url)),
          })).filter((f) => f.url),
          includeInPdf: optBool(o.includeInPdf),
          education: str(o.education) || undefined,
        }))
      : fallback.achievements,
    skillGroups: Array.isArray(input.skillGroups)
      ? list(input.skillGroups, (o) => ({
          category: str(o.category),
          items: strList(o.items),
          certificate: isObj(o.certificate)
            ? {
                title: str(o.certificate.title),
                issuer: str(o.certificate.issuer),
                image: safeImage(str(o.certificate.image)) || null,
              }
            : undefined,
          includeInPdf: optBool(o.includeInPdf),
        }))
      : fallback.skillGroups,
    socials: Array.isArray(input.socials)
      ? list(input.socials, (o) => ({
          icon: str(o.icon),
          name: str(o.name),
          handle: str(o.handle),
          href: safeHref(str(o.href)),
        }))
      : fallback.socials,
    resume: normalizeResume(input.resume, fallback.resume),
  };
}

function normalizeResume(input: unknown, fallback: Resume): Resume {
  if (!isObj(input)) return fallback;
  const bool = (v: unknown, d: boolean) => (typeof v === "boolean" ? v : d);
  return {
    title: str(input.title, fallback.title),
    phone: str(input.phone, fallback.phone),
    location: str(input.location, fallback.location),
    summary: str(input.summary, fallback.summary),
    education: Array.isArray(input.education)
      ? list(input.education, (o) => ({
          degree: str(o.degree),
          institution: str(o.institution),
          period: str(o.period),
          location: str(o.location) || undefined,
          details: strList(o.details),
        }))
      : fallback.education,
    includeCoursework: bool(input.includeCoursework, fallback.includeCoursework),
    includeProjects: bool(input.includeProjects, fallback.includeProjects),
    includeAchievements: bool(input.includeAchievements, fallback.includeAchievements),
    additionalInfo: str(input.additionalInfo, fallback.additionalInfo),
    skillOrder: Array.isArray(input.skillOrder) ? strList(input.skillOrder) : fallback.skillOrder,
  };
}
