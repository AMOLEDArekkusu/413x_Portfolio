// Pure helpers shared by the PDF generator (src/lib/resume.ts) and the admin
// Resume tab. Kept free of pdf-lib so the admin UI can import them cheaply.

import { hasEvidence, type Achievement, type Certificate, type Education, type PortfolioContent, type Project, type SkillGroup } from "@/content/types";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const MONTH_RE =
  "(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sept?(?:ember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\\.?";
// One date: "Oct 2025", "October-2025", "10/2025", "2025", or "Present".
const DATE_RE = new RegExp(
  `\\b${MONTH_RE}[\\s\\-/.,]*(\\d{4})\\b|\\b(\\d{1,2})[/.\\-](\\d{4})\\b|\\b(\\d{4})\\b|\\b(present|current|now|ongoing|today)\\b`,
  "gi",
);
// What may sit between/around dates: spaces, dashes, "to", commas.
const FILLER_RE = /[\s\-–—~,/.]+|\bto\b|\buntil\b/gi;

type DatePart = { month?: number; year?: number; present?: boolean };

function parseDates(raw: string): DatePart[] | null {
  const parts: DatePart[] = [];
  for (const m of raw.matchAll(DATE_RE)) {
    if (m[1]) parts.push({ month: MONTHS.findIndex((x) => m[1].toLowerCase().startsWith(x.toLowerCase())), year: +m[2] });    else if (m[3]) {
      const month = +m[3] - 1;
      if (month < 0 || month > 11) return null;
      parts.push({ month, year: +m[4] });
    } else if (m[5]) parts.push({ year: +m[5] });
    else parts.push({ present: true });
  }
  // Anything left besides separators (e.g. "Expected", "Sem 2") means we don't understand it.
  const leftover = raw.replace(DATE_RE, "").replace(FILLER_RE, "");
  if (leftover || parts.length === 0 || parts.length > 2) return null;
  return parts;
}

const fmt = (d: DatePart) => (d.present ? "Present" : d.month !== undefined ? `${MONTHS[d.month]} ${d.year}` : String(d.year));

export { MONTHS };

/** A month (0–11, optional) and year. */
export type MonthYear = { month?: number; year: number };
/** Structured period as edited by the admin date picker. */
export type PeriodValue = { start?: MonthYear; end?: MonthYear | "present" };

/** Parses a period into start/end; `null` when the text isn't a recognisable date range. */
export function parsePeriod(raw: string | undefined): PeriodValue | null {
  const s = (raw ?? "").trim();
  if (!s) return {};
  const parts = parseDates(s);
  if (!parts) return null;
  const toYM = (d: DatePart): MonthYear | "present" | undefined =>
    d.present ? "present" : d.year !== undefined ? { month: d.month, year: d.year } : undefined;
  const [a, b] = parts.map(toYM);
  if (a === "present") return null; // "Present – …" makes no sense as a start.
  return { start: a, end: b };
}

/** Builds the canonical "MMM YYYY – MMM YYYY" text; equal start and end collapse to one date. */
export function buildPeriod(v: PeriodValue): string {
  const one = (d: MonthYear | "present") => fmt(d === "present" ? { present: true } : d);
  if (!v.start) return v.end && v.end !== "present" ? one(v.end) : "";
  const a = one(v.start);
  const b = v.end ? one(v.end) : "";
  return !b || a === b ? a : `${a} – ${b}`;
}

/**
 * Normalises a free-text period into ATS-friendly "MMM YYYY – MMM YYYY".
 * "June-2026-June-2026" → "Jun 2026", "Oct-2025-Jan-2026" → "Oct 2025 – Jan 2026".
 * Text it can't parse is returned unchanged (trimmed).
 */
export function formatPeriod(raw: string | undefined): string {
  const s = (raw ?? "").trim();
  const v = parsePeriod(s);
  return v ? buildPeriod(v) : s;
}

/** True when a period is written in a way an ATS may mis-read (e.g. "Oct-2025-Jan-2026"). */
export function isMalformedPeriod(raw: string | undefined): boolean {
  const s = (raw ?? "").trim();
  if (!s) return false;
  return /[A-Za-z]{3,}\.?-\d{4}|\d{4}-[A-Za-z]{3,}/.test(s) || parseDates(s) === null;
}

/**
 * Sort key for reverse-chronological order: ongoing ("Present") roles first (latest start first),
 * then by end date, newest first. Unparseable/empty periods sort last.
 */
function recencyKey(raw: string | undefined): [number, number] {
  const v = parsePeriod(raw);
  const ym = (d?: MonthYear) => (d ? d.year * 12 + (d.month ?? 11) : -1);
  if (!v || (!v.start && !v.end)) return [-1, -1];
  if (v.end === "present") return [1, ym(v.start)];
  return [0, ym(v.end ?? v.start)];
}

/** Items newest first by their `period` (stable for ties). */
export function byRecency<T extends { period: string }>(items: T[]): T[] {
  return items
    .map((item, i) => ({ item, i, k: recencyKey(item.period) }))
    .sort((a, b) => b.k[0] - a.k[0] || b.k[1] - a.k[1] || a.i - b.i)
    .map(({ item }) => item);
}

/** "Ipoh,Perak" → "Ipoh, Perak". */
export const tidyPlace = (s: string | undefined) =>
  (s ?? "").replace(/\s*,\s*/g, ", ").replace(/\s{2,}/g, " ").replace(/^, |, $/g, "").trim();

/** Normalises company spacing: "SNS Network(M) Sdn.Bhd" → "SNS Network (M) Sdn. Bhd.". */
export const tidyOrg = (s: string | undefined) =>
  tidyPlace(s)
    .replace(/(\S)\(/g, "$1 (")
    .replace(/\)(?=\w)/g, ") ")
    .replace(/\bSdn\.?\s*Bhd\b\.?/gi, "Sdn. Bhd.")
    .replace(/\s{2,}/g, " ")
    .trim();

/** Removes a leading "•", "-", "*", "–" or "·" bullet marker that was typed into the text. */
export const stripBullet = (s: string) => s.replace(/^\s*(?:[•\-*–—·▪●◦]\s*)+/, "").trim();

/** Splits text into bullet lines: one per line, or per inline "•" when typed on one line. */
export function toBullets(text: string): string[] {
  return text
    .split(/\r?\n|\s+•\s+/)
    .map(stripBullet)
    .filter(Boolean);
}

/** Skill groups in resume order (resume.skillOrder by category), unknown categories last. */
export function orderedSkillGroups(content: PortfolioContent): SkillGroup[] {
  const order = content.resume.skillOrder.map((c) => c.trim().toLowerCase());
  const rank = (g: SkillGroup) => {
    const i = order.indexOf(g.category.trim().toLowerCase());
    return i === -1 ? Number.MAX_SAFE_INTEGER : i;
  };
  return content.skillGroups
    .map((g, i) => ({ g, i }))
    .sort((a, b) => rank(a.g) - rank(b.g) || a.i - b.i)
    .map(({ g }) => g);
}

/** Skill groups the PDF renders, in order. */
export const pdfSkillGroups = (content: PortfolioContent) =>
  orderedSkillGroups(content).filter((g) => g.includeInPdf !== false && g.items.some((i) => i.trim()));

/** Projects the PDF renders. */
export const pdfProjects = (content: PortfolioContent): Project[] =>
  content.resume.includeProjects ? content.projects.filter((p) => p.title.trim() && p.includeInPdf !== false) : [];

/** Stable-ish key an achievement uses to link to an Education entry (no ids exist on education). */
export const educationKey = (e: Education) =>
  `${e.degree.trim()} @ ${e.institution.trim()}`.toLowerCase();

/** Achievements the PDF renders: split into those under an education entry and the standalone section. */
export function pdfAchievements(content: PortfolioContent) {
  const byEducation = new Map<string, Achievement[]>();
  const standalone: Achievement[] = [];
  if (!content.resume.includeAchievements) return { byEducation, standalone };
  const keys = new Set(content.resume.education.map(educationKey));
  for (const a of content.achievements) {
    if (!a.title.trim() || a.includeInPdf === false || !hasEvidence(a)) continue;
    if (a.education && keys.has(a.education)) {
      byEducation.set(a.education, [...(byEducation.get(a.education) ?? []), a]);
    } else standalone.push(a);
  }
  return { byEducation, standalone };
}

const words = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

/**
 * Certificates the PDF lists under "Certifications": skill-group certificates, minus any that only
 * prove an achievement already printed under an Education entry (same file, or the same event name).
 */
export function pdfCertificates(content: PortfolioContent) {
  const underEducation = [...pdfAchievements(content).byEducation.values()].flat();
  const files = new Set(underEducation.flatMap((a) => a.evidence.map((f) => f.url.trim())).filter(Boolean));
  const titles = underEducation.map((a) => words(`${a.title} ${a.organizer}`)).filter(Boolean);
  return content.skillGroups
    .map((g) => g.certificate)
    .filter((c): c is Certificate => Boolean(c && c.title.trim()))
    .filter((c) => {
      if (c.image && files.has(c.image.trim())) return false;
      // Compare the cert's name without its issuer, e.g. "GuildHouse - AMD Hackathon" → "amd hackathon".
      const issuer = words(c.issuer);
      let name = words(c.title);
      if (issuer) name = words(name.replace(issuer, " "));
      return !name || !titles.some((t) => ` ${t} `.includes(` ${name} `));
    });
}

/** One-line form used under an education entry: "Champion - XYZ Competition, IEEE (Mar 2025)". */
export function achievementLine(a: Achievement) {
  const head = [a.result.trim(), a.title.trim()].filter(Boolean).join(" - ");
  const org = a.organizer.trim();
  const when = formatPeriod(a.period);
  return `${head}${org && !a.title.toLowerCase().includes(org.toLowerCase()) ? `, ${org}` : ""}${when ? ` (${when})` : ""}`;
}

/** Bullets for a project: its resume summary when set, else the full description. */
export const projectBullets = (p: Project) => toBullets(p.resumeSummary?.trim() || p.description);

/** True when a location is too vague for recruiters' location filters (e.g. just "Malaysia"). */
export const isGenericLocation = (loc: string) =>
  loc.split(",").map((s) => s.trim()).filter(Boolean).length < 2;
