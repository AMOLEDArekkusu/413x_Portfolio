// Builds an ATS-friendly, fresh-graduate resume PDF from the portfolio content.
//
// Layout (top to bottom): centred name + target role, contact line between two
// rules, then Objective, Education, Internship/Experience, Skills,
// Certifications, Projects — each a bold heading over a thin rule.
//
// ATS rules this follows on purpose:
//  - Real, selectable text in reading order (no images, no text-as-graphics).
//  - Single column, no tables, text boxes, icons or headers/footers — contact
//    details live in the body, where parsers look for them.
//  - Standard font (Helvetica) and standard section headings.
//  - Plain "•" bullets, URLs written out in full text, document metadata set.

import {
  PDFDocument,
  PDFString,
  StandardFonts,
  rgb,
  setCharacterSpacing,
  type PDFFont,
  type PDFPage,
} from "pdf-lib";
import type { PortfolioContent } from "@/content/types";

// A4, ~0.75in side margins like the template.
const PAGE_W = 595.28;
const PAGE_H = 841.89;
const MARGIN_X = 54;
const MARGIN_Y = 48;
const CONTENT_W = PAGE_W - MARGIN_X * 2;

const SIZE = { name: 26, title: 11.5, contact: 10, heading: 12, body: 10.5 };
const LEADING = 1.35;
const INK = rgb(0.1, 0.13, 0.2); // dark navy, as in the template
const RULE = rgb(0.35, 0.38, 0.45);
const SEP = "  |  ";

/** Characters Helvetica (WinAnsi) can't encode, mapped to safe equivalents. */
const REPLACE: Record<string, string> = {
  "→": "->", "←": "<-", "↔": "<->", "−": "-", "‐": "-", "‑": "-",
  " ": " ", " ": " ", " ": " ", "​": "", "≤": "<=", "≥": ">=",
  "≈": "~", "τ": "tau", "λ": "lambda", "μ": "mu", "π": "pi", "✓": "",
};

export function resumeFileName(content: PortfolioContent) {
  const name = content.profile.name.trim().replace(/[^\p{L}\p{N}]+/gu, "_").replace(/^_|_$/g, "");
  return `${name || "Resume"}_Resume.pdf`;
}

const joinParts = (...parts: (string | undefined)[]) =>
  parts.map((p) => (p ?? "").trim()).filter(Boolean).join(" | ");

export async function buildResumePdf(content: PortfolioContent): Promise<Uint8Array> {
  const { profile, resume } = content;
  const doc = await PDFDocument.create();
  const regular = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);

  const encodable = new Map<string, boolean>();
  const clean = (text: string) => {
    let out = "";
    for (const ch of text.normalize("NFC").replace(/[\r\n\t]/g, " ")) {
      const c = REPLACE[ch] ?? ch;
      if (c.length !== 1 || c.charCodeAt(0) < 0x80) { out += c; continue; }
      if (!encodable.has(c)) {
        try { regular.encodeText(c); encodable.set(c, true); } catch { encodable.set(c, false); }
      }
      out += encodable.get(c) ? c : c.normalize("NFKD").replace(/[^\x20-\x7E]/g, "");
    }
    return out.replace(/ {2,}/g, " ").trim();
  };

  let page: PDFPage = doc.addPage([PAGE_W, PAGE_H]);
  let y = PAGE_H - MARGIN_Y;
  const ensure = (h: number) => {
    if (y - h < MARGIN_Y) {
      page = doc.addPage([PAGE_W, PAGE_H]);
      y = PAGE_H - MARGIN_Y;
    }
  };

  const wrap = (text: string, font: PDFFont, size: number, width: number): string[] => {
    const lines: string[] = [];
    let line = "";
    for (const word of text.split(/\s+/).filter(Boolean)) {
      const next = line ? `${line} ${word}` : word;
      if (font.widthOfTextAtSize(next, size) <= width) { line = next; continue; }
      if (line) lines.push(line);
      // Break words longer than a full line (e.g. long URLs).
      let w = word;
      while (font.widthOfTextAtSize(w, size) > width) {
        let i = w.length - 1;
        while (i > 1 && font.widthOfTextAtSize(w.slice(0, i), size) > width) i--;
        lines.push(w.slice(0, i));
        w = w.slice(i);
      }
      line = w;
    }
    if (line) lines.push(line);
    return lines;
  };

  const rule = (gapBelow: number) => {
    page.drawLine({
      start: { x: MARGIN_X, y },
      end: { x: PAGE_W - MARGIN_X, y },
      thickness: 0.8,
      color: RULE,
    });
    y -= gapBelow;
  };

  /** Left-aligned wrapped text; `indent` applies to every line. */
  const paragraph = (raw: string, opts: { font?: PDFFont; size?: number; indent?: number } = {}) => {
    const text = clean(raw);
    if (!text) return;
    const { font = regular, size = SIZE.body, indent = 0 } = opts;
    const lh = size * LEADING;
    for (const line of wrap(text, font, size, CONTENT_W - indent)) {
      ensure(lh);
      page.drawText(line, { x: MARGIN_X + indent, y: y - size, size, font, color: INK });
      y -= lh;
    }
  };

  /** "Label: value" with a bold label; continuation lines start at the margin. */
  const labelled = (labelRaw: string, valueRaw: string) => {
    const label = clean(labelRaw);
    const value = clean(valueRaw);
    if (!label) return paragraph(value);
    const size = SIZE.body;
    const lh = size * LEADING;
    const prefix = `${label}: `;
    const prefixW = bold.widthOfTextAtSize(prefix, size);
    const first = wrap(value, regular, size, CONTENT_W - prefixW);
    const head = first[0] ?? "";
    const rest = value.slice(head.length).trim();
    ensure(lh);
    page.drawText(prefix, { x: MARGIN_X, y: y - size, size, font: bold, color: INK });
    page.drawText(head, { x: MARGIN_X + prefixW, y: y - size, size, font: regular, color: INK });
    y -= lh;
    if (rest) paragraph(rest);
  };

  const bullet = (raw: string) => {
    const text = clean(raw);
    if (!text) return;
    const size = SIZE.body;
    const lh = size * LEADING;
    const indent = 11;
    wrap(text, regular, size, CONTENT_W - indent).forEach((line, i) => {
      ensure(lh);
      if (i === 0) page.drawText("•", { x: MARGIN_X + 1, y: y - size, size, font: regular, color: INK });
      page.drawText(line, { x: MARGIN_X + indent, y: y - size, size, font: regular, color: INK });
      y -= lh;
    });
  };

  const section = (title: string) => {
    // Keep the heading with at least a few lines of its content.
    ensure(14 + SIZE.heading * LEADING + 8 + SIZE.body * LEADING * 3);
    y -= 14;
    page.drawText(title.toUpperCase(), { x: MARGIN_X, y: y - SIZE.heading, size: SIZE.heading, font: bold, color: INK });
    y -= SIZE.heading + 6;
    rule(8);
  };

  /** Centred single line; `tracking` adds letter spacing without splitting the text run. */
  const centered = (text: string, font: PDFFont, size: number, tracking = 0) => {
    if (!text) return;
    const w = font.widthOfTextAtSize(text, size) + tracking * Math.max(text.length - 1, 0);
    if (tracking) page.pushOperators(setCharacterSpacing(tracking));
    page.drawText(text, { x: (PAGE_W - w) / 2, y: y - size, size, font, color: INK });
    if (tracking) page.pushOperators(setCharacterSpacing(0));
  };

  const link = (x: number, yBase: number, w: number, h: number, uri: string) => {
    const annot = doc.context.obj({
      Type: "Annot",
      Subtype: "Link",
      Rect: [x, yBase - 2, x + w, yBase + h],
      Border: [0, 0, 0],
      A: { Type: "Action", S: "URI", URI: PDFString.of(uri) },
    });
    page.node.addAnnot(doc.context.register(annot));
  };

  // ---- Header: name, target role ----
  const name = clean(profile.name) || clean(profile.alias);
  centered(name.toUpperCase(), bold, SIZE.name);
  y -= SIZE.name + 10;
  const title = clean(resume.title || profile.role);
  centered(title.toUpperCase(), regular, SIZE.title, 1.6);
  y -= SIZE.title + 16;

  // ---- Contact line between two rules (in the body, never a PDF header) ----
  const urlText = (href: string) => href.replace(/^https?:\/\//i, "").replace(/^www\./i, "").replace(/\/$/, "");
  const isProfileLink = (s: PortfolioContent["socials"][number]) =>
    /^https?:\/\//i.test(s.href) &&
    /linkedin|github|gitlab|behance|dribbble|portfolio|website|\[web\]|\[gh\]|\[in\]/i.test(`${s.name} ${s.icon} ${s.href}`);
  // LinkedIn before GitHub/portfolio, as in the template.
  const profileLinks = content.socials
    .filter(isProfileLink)
    .sort((a, b) => Number(!/linkedin/i.test(a.href)) - Number(!/linkedin/i.test(b.href)))
    .map((s) => ({ text: clean(urlText(s.href)), href: s.href }));

  const contact: { text: string; href?: string }[] = [
    { text: clean(resume.phone) },
    { text: clean(resume.location) },
    { text: clean(profile.email), href: `mailto:${profile.email.trim()}` },
    ...profileLinks,
  ].filter((c) => c.text);

  rule(8);
  {
    const size = SIZE.contact;
    const lh = size * LEADING;
    const sepW = regular.widthOfTextAtSize(SEP, size);
    // Greedily pack items into centred lines.
    const lines: (typeof contact)[] = [[]];
    let lineW = 0;
    for (const item of contact) {
      const w = regular.widthOfTextAtSize(item.text, size);
      const cur = lines[lines.length - 1];
      if (cur.length && lineW + sepW + w > CONTENT_W) {
        lines.push([item]);
        lineW = w;
      } else {
        lineW += (cur.length ? sepW : 0) + w;
        cur.push(item);
      }
    }
    for (const items of lines.filter((l) => l.length)) {
      const widths = items.map((i) => regular.widthOfTextAtSize(i.text, size));
      const total = widths.reduce((a, b) => a + b, 0) + sepW * (items.length - 1);
      let x = (PAGE_W - total) / 2;
      items.forEach((item, i) => {
        if (i) {
          page.drawText(SEP, { x, y: y - size, size, font: regular, color: INK });
          x += sepW;
        }
        page.drawText(item.text, { x, y: y - size, size, font: regular, color: INK });
        if (item.href) link(x, y - size, widths[i], size, item.href);
        x += widths[i];
      });
      y -= lh;
    }
  }
  y -= 4;
  rule(0);

  // ---- Objective ----
  const objective = resume.summary.trim() || profile.lead;
  if (clean(objective)) {
    section("Objective");
    paragraph(objective);
  }

  // ---- Education ----
  const education = resume.education.filter((e) => e.degree.trim() || e.institution.trim());
  const courses = resume.includeCoursework ? content.coursework.map((c) => c.title.trim()).filter(Boolean) : [];
  if (education.length || courses.length) {
    section("Education");
    education.forEach((e, i) => {
      if (i) y -= 4;
      // Degree | University, Location | Period
      paragraph(joinParts(e.degree, [e.institution, e.location].filter((s) => s?.trim()).join(", "), e.period));
      e.details.forEach(bullet);
    });
    if (courses.length) labelled("Relevant Coursework", courses.join(", "));
  }

  // ---- Internship / Experience ----
  const jobs = content.workExperience.filter((w) => w.role.trim() || w.company.trim());
  if (jobs.length) {
    section(jobs.every((w) => /intern/i.test(w.role)) ? "Internship" : "Experience");
    jobs.forEach((w, i) => {
      if (i) y -= 5;
      // Company | Role | City, Country | Period
      paragraph(joinParts(w.company, w.role, w.location, w.period));
      w.bullets.forEach(bullet);
    });
  }

  // ---- Skills ----
  const skillGroups = content.skillGroups.filter((g) => g.items.some((i) => i.trim()));
  if (skillGroups.length) {
    section("Skills");
    for (const g of skillGroups) labelled(g.category, g.items.map((i) => i.trim()).filter(Boolean).join(", "));
  }

  // ---- Certifications ----
  const certs = content.skillGroups
    .map((g) => g.certificate)
    .filter((c): c is NonNullable<typeof c> => Boolean(c && c.title.trim()));
  if (certs.length) {
    section("Certifications");
    certs.forEach((c) => paragraph(joinParts(c.title, c.issuer)));
  }

  // ---- Projects ----
  const projects = resume.includeProjects ? content.projects.filter((p) => p.title.trim()) : [];
  if (projects.length) {
    section("Projects");
    projects.forEach((p, i) => {
      if (i) y -= 5;
      // Project Name | Tools
      const tools = p.pills.map((x) => x.trim()).filter(Boolean).join(", ");
      const name = p.status === "In progress" ? `${p.title.trim()} (In Progress)` : p.title;
      paragraph(joinParts(name, tools));
      if (p.description.trim()) bullet(p.description);
    });
  }

  // ---- Metadata (some ATS read title/author/keywords) ----
  doc.setTitle(`${name} - Resume`);
  doc.setAuthor(name);
  doc.setSubject(title);
  doc.setKeywords(skillGroups.flatMap((g) => g.items.map((i) => clean(i))).filter(Boolean));
  doc.setCreator("413x Portfolio");
  doc.setProducer("413x Portfolio");
  doc.setLanguage("en");

  return doc.save();
}
