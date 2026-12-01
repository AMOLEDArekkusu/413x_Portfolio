// Builds an ATS-friendly, fresh-graduate resume PDF from the portfolio content.
//
// Layout (top to bottom): centred name + target role, contact lines between two
// rules, then Objective, Education (+ linked achievements), Experience, Skills
// (+ additional info), Certifications, Projects, Awards & Competitions — each a bold heading over a thin rule. Sized to fit
// a typical graduate resume on one A4 page.
//
// ATS rules this follows on purpose:
//  - Real, selectable text in reading order (no images, no text-as-graphics).
//  - Single column, no tables, text boxes, icons or headers/footers — contact
//    details live in the body, where parsers look for them.
//  - Standard font (Helvetica) and standard section headings.
//  - Every bullet is "• text" in one text run, so parsers see the marker.
//  - Dates as "MMM YYYY – MMM YYYY"; URLs written out in full; metadata set.
//  - An entry (job, degree, project…) is never split across pages.

import {
  PDFDocument,
  PDFString,
  StandardFonts,
  beginText,
  endText,
  popGraphicsState,
  pushGraphicsState,
  rgb,
  setCharacterSpacing,
  setFillingColor,
  setFontAndSize,
  setTextMatrix,
  showText,
  type PDFFont,
  type PDFPage,
} from "pdf-lib";
import type { PortfolioContent } from "@/content/types";
import {
  achievementLine,
  educationKey,
  formatPeriod,
  pdfAchievements,
  pdfProjects,
  pdfSkillGroups,
  projectBullets,
  stripBullet,
  toBullets,
} from "@/lib/resumeFormat";

// A4 with ~0.65in side margins.
const PAGE_W = 595.28;
const PAGE_H = 841.89;
const MARGIN_X = 46;
const MARGIN_Y = 38;
const CONTENT_W = PAGE_W - MARGIN_X * 2;

const SIZE = { name: 20, title: 10.5, contact: 9.5, heading: 11, body: 10 };
const LEADING = 1.24;
const SECTION_GAP = 9; // space above a section heading
const ENTRY_GAP = 4; // space between entries within a section
const INK = rgb(0.1, 0.13, 0.2); // dark navy
const RULE = rgb(0.35, 0.38, 0.45);
const SEP = " | ";
const BULLET = "•  ";

/** Characters Helvetica (WinAnsi) can't encode, or that parsers split on, mapped to safe equivalents. */
const REPLACE: Record<string, string> = {
  "→": "->", "←": "<-", "↔": "<->", "−": "-", "‐": "-", "‑": "-", "—": " - ",
  " ": " ", " ": " ", " ": " ", "​": "", "≤": "<=", "≥": ">=",
  "≈": "~", "τ": "tau", "λ": "lambda", "μ": "mu", "π": "pi", "✓": "",
};

export function resumeFileName(content: PortfolioContent) {
  const name = content.profile.name.trim().replace(/[^\p{L}\p{N}]+/gu, "_").replace(/^_|_$/g, "");
  return `${name || "Resume"}_Resume.pdf`;
}

type Seg = { text: string; bold?: boolean };

export async function buildResumePdf(content: PortfolioContent): Promise<Uint8Array> {
  return (await renderResume(content)).bytes;
}

/** Builds the PDF and reports its page count (the admin checklist warns when it exceeds 1). */
export async function renderResume(content: PortfolioContent): Promise<{ bytes: Uint8Array; pages: number }> {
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
  // While measuring, layout runs normally but nothing is drawn and no pages are added.
  let measuring = false;

  const ensure = (h: number) => {
    if (measuring || y - h >= MARGIN_Y) return;
    page = doc.addPage([PAGE_W, PAGE_H]);
    y = PAGE_H - MARGIN_Y;
  };

  /** Lays `draw` out once to measure it, then moves to a new page first if it wouldn't fit. */
  const keepTogether = (draw: () => void) => {
    const y0 = y;
    measuring = true;
    draw();
    measuring = false;
    const h = y0 - y;
    y = y0;
    if (h <= PAGE_H - MARGIN_Y * 2) ensure(h);
    draw();
  };

  const text = (s: string, x: number, size: number, font: PDFFont) => runs([{ s, font }], x, size);

  /**
   * Draws consecutive runs (e.g. bold then regular) in ONE text object, so the
   * viewer places each run after the previous one using its own glyph widths.
   * Positioning runs separately breaks when a viewer substitutes a slightly
   * wider font for Helvetica-Bold (the space before "|" disappears).
   */
  const runs = (parts: { s: string; font: PDFFont }[], x: number, size: number) => {
    if (measuring || !parts.some((p) => p.s)) return;
    const ops = [pushGraphicsState(), beginText(), setFillingColor(INK), setTextMatrix(1, 0, 0, 1, x, y - size)];
    for (const { s, font } of parts) {
      if (!s) continue;
      ops.push(setFontAndSize(page.node.newFontDictionary(font.name, font.ref), size), showText(font.encodeText(s)));
    }
    ops.push(endText(), popGraphicsState());
    page.pushOperators(...ops);
  };

  const rule = (gapBelow: number) => {
    if (!measuring) {
      page.drawLine({ start: { x: MARGIN_X, y }, end: { x: PAGE_W - MARGIN_X, y }, thickness: 0.7, color: RULE });
    }
    y -= gapBelow;
  };

  /**
   * Wraps mixed regular/bold segments into lines and draws them. The first line
   * starts at `indent`, later lines at `hang`. Words of the same font on a line
   * are drawn as one text run so parsers read them in order.
   */
  const flow = (segs: Seg[], opts: { size?: number; indent?: number; hang?: number } = {}) => {
    const { size = SIZE.body, indent = 0, hang = indent } = opts;
    const words = segs.flatMap((s) => {
      const font = s.bold ? bold : regular;
      return clean(s.text).split(" ").filter(Boolean).map((w) => ({ w, font }));
    });
    if (!words.length) return;
    const space = (f: PDFFont) => f.widthOfTextAtSize(" ", size);

    type Word = (typeof words)[number];
    const lines: Word[][] = [[]];
    let lineW = 0;
    for (const word of words) {
      const max = CONTENT_W - (lines.length === 1 ? indent : hang);
      let w = word.font.widthOfTextAtSize(word.w, size);
      const cur = lines[lines.length - 1];
      if (cur.length && lineW + space(word.font) + w > max) {
        lines.push([]);
        lineW = 0;
      }
      // Break a single word longer than a full line (e.g. a long URL).
      let rest = word.w;
      while (w > CONTENT_W - hang && rest.length > 2) {
        let i = rest.length - 1;
        while (i > 1 && word.font.widthOfTextAtSize(rest.slice(0, i), size) > CONTENT_W - hang) i--;
        lines[lines.length - 1].push({ w: rest.slice(0, i), font: word.font });
        lines.push([]);
        lineW = 0;
        rest = rest.slice(i);
        w = word.font.widthOfTextAtSize(rest, size);
      }
      const line = lines[lines.length - 1];
      lineW += (line.length ? space(word.font) : 0) + w;
      line.push({ w: rest, font: word.font });
    }

    const lh = size * LEADING;
    lines.filter((l) => l.length).forEach((line, li) => {
      ensure(lh);
      // Group consecutive same-font words into runs; the space opens the next
      // run (some parsers drop a trailing space after bold text).
      const parts: { s: string; font: PDFFont }[] = [];
      for (const word of line) {
        const last = parts[parts.length - 1];
        if (last?.font === word.font) last.s += ` ${word.w}`;
        else parts.push({ s: last ? ` ${word.w}` : word.w, font: word.font });
      }
      runs(parts, MARGIN_X + (li === 0 ? indent : hang), size);
      y -= lh;
    });
  };

  const paragraph = (raw: string) => flow([{ text: raw }]);

  /** "• text" in one run; wrapped lines hang under the text, not the marker. */
  const bullet = (raw: string) => {
    const body = stripBullet(raw);
    if (!clean(body)) return;
    flow([{ text: `${BULLET}${body}` }], { hang: regular.widthOfTextAtSize(BULLET, SIZE.body) });
  };

  /** "Label: value" with a bold label. */
  const labelled = (label: string, value: string) =>
    flow(clean(label) ? [{ text: `${label}:`, bold: true }, { text: value }] : [{ text: value }]);

  /** Entry header: bold name followed by " | detail | detail". */
  const entryHeader = (name: string, ...details: (string | undefined)[]) => {
    const rest = details.map((d) => clean(d ?? "")).filter(Boolean);
    flow([{ text: name, bold: true }, ...(rest.length ? [{ text: `${SEP}${rest.join(SEP)}` }] : [])]);
  };

  const heading = (title: string) => {
    y -= SECTION_GAP;
    ensure(SIZE.heading + 3);
    text(title.toUpperCase(), MARGIN_X, SIZE.heading, bold);
    y -= SIZE.heading + 3;
    rule(4);
  };

  /** A section: its heading always stays on the same page as the first entry. */
  const section = (title: string, entries: (() => void)[], gap = ENTRY_GAP) => {
    if (!entries.length) return;
    entries.forEach((entry, i) => {
      if (i === 0) keepTogether(() => { heading(title); entry(); });
      else {
        y -= gap;
        keepTogether(entry);
      }
    });
  };

  /** Centred single line; `tracking` adds letter spacing without splitting the text run. */
  const centered = (s: string, font: PDFFont, size: number, tracking = 0) => {
    if (!s) return;
    const w = font.widthOfTextAtSize(s, size) + tracking * Math.max(s.length - 1, 0);
    if (tracking) page.pushOperators(setCharacterSpacing(tracking));
    page.drawText(s, { x: (PAGE_W - w) / 2, y: y - size, size, font, color: INK });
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
  y -= SIZE.name + 6;
  const title = clean(resume.title || profile.role);
  centered(title.toUpperCase(), regular, SIZE.title, 1.2);
  y -= SIZE.title + 9;

  // ---- Contact lines between two rules (in the body, never a PDF header) ----
  const urlText = (href: string) => href.replace(/^https?:\/\//i, "").replace(/^www\./i, "").replace(/\/$/, "");
  const isProfileLink = (s: PortfolioContent["socials"][number]) =>
    /^https?:\/\//i.test(s.href) &&
    /linkedin|github|gitlab|behance|dribbble|portfolio|website|\[web\]|\[gh\]|\[in\]/i.test(`${s.name} ${s.icon} ${s.href}`);
  // LinkedIn before GitHub/portfolio.
  const profileLinks = content.socials
    .filter(isProfileLink)
    .sort((a, b) => Number(!/linkedin/i.test(a.href)) - Number(!/linkedin/i.test(b.href)))
    .map((s) => ({ text: clean(urlText(s.href)), href: s.href }));

  type Item = { text: string; href?: string };
  const personal: Item[] = [
    { text: clean(resume.phone) },
    { text: clean(resume.location) },
    { text: clean(profile.email), href: `mailto:${profile.email.trim()}` },
  ].filter((c) => c.text);
  const links = profileLinks.filter((c) => c.text);

  rule(5);
  {
    const size = SIZE.contact;
    const sepW = regular.widthOfTextAtSize(SEP, size);
    const width = (items: Item[]) =>
      items.reduce((a, i) => a + regular.widthOfTextAtSize(i.text, size), 0) + sepW * Math.max(items.length - 1, 0);
    // One line when everything fits; else personal details / profile links on two lines.
    let lines: Item[][] =
      width([...personal, ...links]) <= CONTENT_W ? [[...personal, ...links]] : [personal, links];
    // Fall back to greedy packing if a line is still too wide (very long URLs).
    if (lines.some((l) => width(l) > CONTENT_W)) {
      lines = [[]];
      for (const item of [...personal, ...links]) {
        const cur = lines[lines.length - 1];
        if (cur.length && width([...cur, item]) > CONTENT_W) lines.push([item]);
        else cur.push(item);
      }
    }
    for (const items of lines.filter((l) => l.length)) {
      let x = (PAGE_W - width(items)) / 2;
      runs([{ s: items.map((i) => i.text).join(SEP), font: regular }], x, size);
      items.forEach((item, i) => {
        if (i) x += sepW;
        const w = regular.widthOfTextAtSize(item.text, size);
        if (item.href) link(x, y - size, w, size, item.href);
        x += w;
      });
      y -= size * LEADING;
    }
  }
  y -= 2;
  rule(0);

  // ---- Objective ----
  const objective = resume.summary.trim() || profile.lead;
  if (clean(objective)) section("Objective", [() => paragraph(objective)]);

  // ---- Education ----
  const education = resume.education.filter((e) => e.degree.trim() || e.institution.trim());
  const awards = pdfAchievements(content);
  const courses = resume.includeCoursework ? content.coursework.map((c) => c.title.trim()).filter(Boolean) : [];
  section("Education", [
    ...education.map((e) => () => {
      // Degree | University, Location | Period
      const school = [e.institution, e.location].map((s) => s?.trim()).filter(Boolean).join(", ");
      if (e.degree.trim()) entryHeader(e.degree, school, formatPeriod(e.period));
      else entryHeader(school, formatPeriod(e.period));
      e.details.forEach(bullet);
      (awards.byEducation.get(educationKey(e)) ?? []).forEach((a) => bullet(achievementLine(a)));
    }),
    ...(courses.length ? [() => labelled("Relevant Coursework", courses.join(", "))] : []),
  ], 2);

  // ---- Experience ----
  const jobs = content.workExperience.filter((w) => w.role.trim() || w.company.trim());
  section(
    jobs.length && jobs.every((w) => /intern/i.test(w.role)) ? "Internship" : "Experience",
    jobs.map((w) => () => {
      // Role | Company | City, State | Period
      entryHeader(w.role.trim() || w.company, w.role.trim() ? w.company : "", w.location, formatPeriod(w.period));
      w.bullets.forEach(bullet);
    }),
  );

  // ---- Skills (+ languages / additional info) ----
  const skillGroups = pdfSkillGroups(content);
  const extra = clean(resume.additionalInfo ?? "");
  section("Skills", [
    ...skillGroups.map((g) => () => labelled(g.category, g.items.map((i) => i.trim()).filter(Boolean).join(", "))),
    ...(extra
      ? [() => {
          // "Languages: English | Own transport" → bold "Languages:" labels, parts joined by " | ".
          const segs: Seg[] = [];
          extra.split("|").map((p) => p.trim()).filter(Boolean).forEach((part, i) => {
            if (i) segs.push({ text: SEP.trim() });
            const m = /^([^:]{1,40}):\s*(.*)$/.exec(part);
            if (m) segs.push({ text: `${m[1]}:`, bold: true }, { text: m[2] });
            else segs.push({ text: part });
          });
          flow(segs);
        }]
      : []),
  ], 0);

  // ---- Certifications ----
  const certs = content.skillGroups
    .map((g) => g.certificate)
    .filter((c): c is NonNullable<typeof c> => Boolean(c && c.title.trim()));
  section(
    "Certifications",
    certs.map((c) => () => {
      // Title | Issuer — the issuer is dropped when the title already names it.
      const issuer = c.issuer.trim();
      const dup = issuer && c.title.toLowerCase().includes(issuer.toLowerCase());
      entryHeader(c.title, dup ? "" : issuer);
    }),
    0,
  );

  // ---- Projects ----
  section(
    "Projects",
    pdfProjects(content).map((p) => () => {
      // Project Name (In Progress) | Tools
      const tools = p.pills.map((x) => x.trim()).filter(Boolean).join(", ");
      entryHeader(p.status === "In progress" ? `${p.title.trim()} (In Progress)` : p.title, tools);
      projectBullets(p).forEach(bullet);
    }),
  );

  // ---- Awards & Competitions (achievements not listed under an education entry) ----
  section(
    "Awards & Competitions",
    awards.standalone.map((a) => () => {
      // Title | Result | Organizer, Location | Period
      const org = [a.organizer, a.location].map((s) => s?.trim()).filter(Boolean).join(", ");
      entryHeader(a.title, a.result, org, formatPeriod(a.period));
      toBullets(a.description).forEach(bullet);
    }),
  );

  // ---- Metadata (some ATS read title/author/keywords) ----
  doc.setTitle(`${name} - Resume`);
  doc.setAuthor(name);
  doc.setSubject(title);
  doc.setKeywords(skillGroups.flatMap((g) => g.items.map((i) => clean(i))).filter(Boolean));
  doc.setCreator("413x Portfolio");
  doc.setProducer("413x Portfolio");
  doc.setLanguage("en");

  return { bytes: await doc.save(), pages: doc.getPageCount() };
}
