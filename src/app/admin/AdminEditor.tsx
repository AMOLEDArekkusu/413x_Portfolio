"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, useTransition } from "react";
import { upload as blobUpload } from "@vercel/blob/client";
import {
  BsArrowDown,
  BsArrowUp,
  BsBoxArrowRight,
  BsChevronDown,
  BsClockHistory,
  BsDownload,
  BsFileEarmarkPdf,
  BsFiles,
  BsMoonStars,
  BsPlusLg,
  BsSun,
  BsTrash3,
  BsUpload,
} from "react-icons/bs";
import { useTheme } from "@/lib/useTheme";
import {
  ACHIEVEMENT_CATEGORIES,
  PROJECT_STATUSES,
  hasEvidence,
  normalizeContent,
  type Achievement,
  type AchievementCategory,
  type Education,
  type PortfolioContent,
  type Project,
  type ProjectStatus,
  type SkillGroup,
} from "@/content/types";
import { FILE_MAX_BYTES, IMAGE_TYPES, PDF_TYPE, PPTX_TYPE, fileKind, formatBytes } from "@/lib/files";
import {
  MONTHS,
  buildPeriod,
  educationKey,
  isGenericLocation,
  isMalformedPeriod,
  orderedSkillGroups,
  parsePeriod,
  type PeriodValue,
} from "@/lib/resumeFormat";
import { loadHistory, logout, save } from "./actions";

/** Whether Vercel Blob is connected; without it only small images can be uploaded (stored in Redis). */
const BlobContext = createContext(false);
const LEGACY_MAX_BYTES = 3 * 1024 * 1024;

// ---------------------------------------------------------------------------
// Sections
// ---------------------------------------------------------------------------

const SECTIONS = [
  { id: "profile", label: "Profile" },
  { id: "about", label: "About" },
  { id: "coursework", label: "Coursework" },
  { id: "projects", label: "Projects" },
  { id: "stats", label: "Stats" },
  { id: "experience", label: "Experience" },
  { id: "achievements", label: "Achievements" },
  { id: "skills", label: "Skills" },
  { id: "socials", label: "Socials" },
  { id: "resume", label: "Resume (PDF)" },
] as const;
type SectionId = (typeof SECTIONS)[number]["id"];

const SOCIAL_ICONS = [
  { value: "[gh]", label: "GitHub" },
  { value: "[in]", label: "LinkedIn" },
  { value: "[ig]", label: "Instagram" },
  { value: "[x]", label: "X / Twitter" },
  { value: "[yt]", label: "YouTube" },
  { value: "[dc]", label: "Discord" },
  { value: "[web]", label: "Website" },
  { value: "[@]", label: "Email" },
];

/** Drop blank list entries left over from editing before saving. */
function clean(c: PortfolioContent): PortfolioContent {
  const lines = (xs: string[]) => xs.map((x) => x.trim()).filter(Boolean);
  return {
    ...c,
    about: { ...c.about, paragraphs: c.about.paragraphs.filter((p) => p.trim()) },
    projects: c.projects.map((p) => ({
      ...p,
      pills: lines(p.pills),
      attachments: (p.attachments ?? []).filter((f) => f.url.trim()),
    })),
    workExperience: c.workExperience.map((w) => ({ ...w, bullets: lines(w.bullets) })),
    achievements: c.achievements.map((a) => ({ ...a, evidence: a.evidence.filter((f) => f.url.trim()) })),
    skillGroups: c.skillGroups.map((g) => ({ ...g, items: lines(g.items) })),
    resume: {
      ...c.resume,
      education: c.resume.education.map((e) => ({ ...e, details: lines(e.details) })),
    },
  };
}

// ---------------------------------------------------------------------------
// Editor
// ---------------------------------------------------------------------------

export function AdminEditor({
  initial,
  initialSavedAt,
  storeConfigured,
  blobConfigured,
}: {
  initial: PortfolioContent;
  initialSavedAt: string | null;
  storeConfigured: boolean;
  blobConfigured: boolean;
}) {
  const [content, setContent] = useState(initial);
  const [savedJson, setSavedJson] = useState(() => JSON.stringify(initial));
  const [lastSavedAt, setLastSavedAt] = useState(initialSavedAt);
  const [section, setSection] = useState<SectionId>("profile");
  // Bumped when content is replaced wholesale (import / history) to reset list editors.
  const [version, setVersion] = useState(0);
  const [status, setStatus] = useState<{ kind: "ok" | "error" | "info"; text: string } | null>(null);
  const [saving, startSaving] = useTransition();
  const { dark, toggle } = useTheme();

  const dirty = useMemo(() => JSON.stringify(content) !== savedJson, [content, savedJson]);

  const update = useCallback(<K extends keyof PortfolioContent>(key: K, value: PortfolioContent[K]) => {
    setContent((c) => ({ ...c, [key]: value }));
  }, []);

  const doSave = useCallback(() => {
    if (!storeConfigured) {
      setStatus({ kind: "error", text: "Redis isn't configured — set KV_REST_API_URL / KV_REST_API_TOKEN." });
      return;
    }
    const cleaned = clean(content);
    const unproven = cleaned.achievements.filter((a) => !hasEvidence(a));
    if (unproven.length) {
      setSection("achievements");
      setStatus({
        kind: "error",
        text: `Upload evidence for: ${unproven.map((a) => a.title || "untitled achievement").join(", ")}`,
      });
      return;
    }
    startSaving(async () => {
      const res = await save(cleaned);
      if (res.ok) {
        setContent(cleaned);
        setSavedJson(JSON.stringify(cleaned));
        setLastSavedAt(res.savedAt);
        setStatus(null);
      } else {
        setStatus({ kind: "error", text: res.error });
      }
    });
  }, [content, storeConfigured]);

  // Ctrl/Cmd+S to save; warn before leaving with unsaved edits.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        if (!saving) doSave();
      }
    };
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      if (dirty) e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("beforeunload", onBeforeUnload);
    };
  }, [doSave, dirty, saving]);

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(clean(content), null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `portfolio-content-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const importRef = useRef<HTMLInputElement>(null);
  const importJson = async (file: File) => {
    try {
      const parsed = JSON.parse(await file.text());
      setContent(normalizeContent(parsed, content));
      setVersion((v) => v + 1);
      setStatus({ kind: "info", text: `Imported ${file.name} — review, then Save to publish.` });
    } catch {
      setStatus({ kind: "error", text: "That file isn't valid JSON." });
    }
  };

  return (
    <BlobContext.Provider value={blobConfigured}>
    <div className="min-h-[100dvh] bg-bg text-fg">
      {/* Top bar */}
      <header className="sticky top-0 z-20 border-b border-line bg-surface/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-3 px-4 py-3">
          <div className="mr-auto">
            <p className="font-mono text-[0.65rem] uppercase tracking-[0.14em] text-amber">{"// admin"}</p>
            <h1 className="font-display text-2xl leading-none">Portfolio content</h1>
          </div>

          {status && (
            <span
              className={`font-mono text-[0.75rem] ${
                status.kind === "error" ? "text-violet" : status.kind === "ok" ? "text-cyan" : "text-amber"
              }`}
            >
              {status.text}
            </span>
          )}
          {dirty ? (
            !saving && <span className="font-mono text-[0.75rem] text-amber">● Unsaved changes</span>
          ) : (
            lastSavedAt && (
              // Cyan right after a save in this session; muted when it's from an earlier visit.
              <span
                className={`font-mono text-[0.75rem] ${lastSavedAt !== initialSavedAt ? "text-cyan" : "text-muted"}`}
              >
                ✓ Saved ·{" "}
                {/* Formatted in the viewer's locale/timezone, which differs from the server's. */}
                <time dateTime={lastSavedAt} suppressHydrationWarning>
                  {formatSavedAt(lastSavedAt)}
                </time>
              </span>
            )
          )}

          <HistoryMenu
            onPick={(c, when) => {
              setContent(c);
              setVersion((v) => v + 1);
              setStatus({ kind: "info", text: `Loaded version from ${when} — Save to restore it.` });
            }}
          />
          <IconButton label="Resume PDF" onClick={() => setSection("resume")}>
            <BsFileEarmarkPdf />
          </IconButton>
          <IconButton label="Export JSON" onClick={exportJson}>
            <BsDownload />
          </IconButton>
          <IconButton label="Import JSON" onClick={() => importRef.current?.click()}>
            <BsUpload />
          </IconButton>
          <input
            ref={importRef}
            type="file"
            accept="application/json,.json"
            hidden
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) importJson(f);
              e.target.value = "";
            }}
          />
          <IconButton label={dark ? "Light mode" : "Dark mode"} onClick={toggle}>
            {dark ? <BsSun /> : <BsMoonStars />}
          </IconButton>
          <a
            href="/"
            target="_blank"
            className="rounded-[3px] border border-line px-3 py-1.5 font-mono text-[0.78rem] text-muted hover:border-cyan hover:text-cyan"
          >
            view site ↗
          </a>
          <button
            onClick={doSave}
            disabled={saving || !dirty}
            className="rounded-[3px] border border-cyan bg-cyan px-4 py-1.5 font-mono text-[0.8rem] font-semibold text-surface transition-opacity disabled:opacity-50"
          >
            {saving ? "Saving…" : "Save"}
          </button>
          <form action={logout}>
            <IconButton label="Sign out" type="submit">
              <BsBoxArrowRight />
            </IconButton>
          </form>
        </div>
      </header>

      {!storeConfigured && (
        <div className="border-b border-amber/40 bg-amber/10 px-4 py-2 text-center font-mono text-[0.78rem] text-amber">
          No database connected — you&rsquo;re seeing seed content and saving is disabled. Connect Upstash Redis
          (KV_REST_API_URL / KV_REST_API_TOKEN).
        </div>
      )}
      {storeConfigured && !blobConfigured && (
        <div className="border-b border-amber/40 bg-amber/10 px-4 py-2 text-center font-mono text-[0.78rem] text-amber">
          Vercel Blob isn&rsquo;t connected — only images up to 3 MB can be uploaded. Connect a Blob store
          (BLOB_READ_WRITE_TOKEN) to upload PDFs and slides.
        </div>
      )}

      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-6 md:flex-row">
        {/* Section nav */}
        <nav className="flex shrink-0 gap-1 overflow-x-auto md:w-44 md:flex-col">
          {SECTIONS.map((s) => (
            <button
              key={s.id}
              onClick={() => setSection(s.id)}
              className={`whitespace-nowrap rounded-[3px] border px-3 py-2 text-left font-mono text-[0.8rem] transition-colors ${
                section === s.id
                  ? "border-cyan/40 bg-cyan/10 text-cyan"
                  : "border-transparent text-muted hover:bg-surface-2 hover:text-fg"
              }`}
            >
              {s.label}
            </button>
          ))}
        </nav>

        <main key={version} className="min-w-0 flex-1">
          {section === "profile" && <ProfileSection content={content} update={update} />}
          {section === "about" && <AboutSection content={content} update={update} />}
          {section === "coursework" && (
            <Section title="Coursework" hint="Shown on the About tab as a timeline.">
              <ListEditor
                items={content.coursework}
                onChange={(v) => update("coursework", v)}
                create={() => ({ code: "", title: "" })}
                title={(c) => c.title || c.code || "New course"}
                render={(c, set) => (
                  <Grid>
                    <Field label="Code" value={c.code} onChange={(code) => set({ ...c, code })} />
                    <Field label="Title" value={c.title} onChange={(title) => set({ ...c, title })} />
                  </Grid>
                )}
              />
            </Section>
          )}
          {section === "projects" && (
            <Section title="Projects" hint="The first project is featured on the Overview tab. Use ↑/↓ to reorder.">
              <ListEditor
                items={content.projects}
                onChange={(v) => update("projects", v)}
                create={() => ({ tag: "", title: "", description: "", pills: [], status: "In progress" as ProjectStatus })}
                title={(p) => p.title || "New project"}
                subtitle={(p) => [p.tag, p.status].filter(Boolean).join(" · ")}
                render={(p, set) => (
                  <>
                    <Grid>
                      <Field label="Title" value={p.title} onChange={(title) => set({ ...p, title })} />
                      <Field
                        label="Tag"
                        value={p.tag}
                        onChange={(tag) => set({ ...p, tag })}
                        placeholder="FYP, Hackathon, Web App…"
                      />
                    </Grid>
                    <Select
                      label="Status"
                      value={p.status}
                      options={PROJECT_STATUSES.map((s) => ({ value: s, label: s }))}
                      onChange={(status) => set({ ...p, status: status as ProjectStatus })}
                    />
                    <Field
                      label="Description"
                      multiline
                      rows={5}
                      value={p.description}
                      onChange={(description) => set({ ...p, description })}
                    />
                    <Field
                      label="Problem (optional)"
                      multiline
                      rows={2}
                      value={p.problem ?? ""}
                      onChange={(v) => set({ ...p, problem: v || undefined })}
                    />
                    <Field
                      label="Solution (optional)"
                      multiline
                      rows={2}
                      value={p.solution ?? ""}
                      onChange={(v) => set({ ...p, solution: v || undefined })}
                    />
                    <Field
                      label="Outcome (optional)"
                      multiline
                      rows={2}
                      value={p.outcome ?? ""}
                      onChange={(v) => set({ ...p, outcome: v || undefined })}
                    />
                    <LinesField label="Tech / tags (one per line)" value={p.pills} onChange={(pills) => set({ ...p, pills })} />
                    <h3 className="mb-2 mt-4 font-mono text-[0.7rem] uppercase tracking-wide text-muted">
                      Attachments — slides, report, poster…
                    </h3>
                    <ListEditor
                      items={p.attachments ?? []}
                      onChange={(attachments) => set({ ...p, attachments })}
                      create={() => ({ label: "", url: "" })}
                      title={(f) => f.label || "New attachment"}
                      subtitle={(f) => (f.url ? fileKind(f.url) : "no file yet")}
                      render={(f, setF) => (
                        <>
                          <Field
                            label="Label"
                            value={f.label}
                            onChange={(label) => setF({ ...f, label })}
                            placeholder="FYP presentation slides"
                          />
                          <FileField
                            label="File"
                            accept={[PDF_TYPE, PPTX_TYPE, ...IMAGE_TYPES]}
                            hint="PDF, PPTX or image"
                            value={f.url || null}
                            onChange={(url) => setF({ ...f, url: url ?? "" })}
                          />
                        </>
                      )}
                    />
                  </>
                )}
              />
            </Section>
          )}
          {section === "stats" && (
            <Section title="Quick stats" hint="The three tiles on the Overview tab. Values are free text.">
              <StatsHelper content={content} />
              <ListEditor
                items={content.stats}
                onChange={(v) => update("stats", v)}
                create={() => ({ value: "", label: "" })}
                title={(s) => `${s.value || "?"} — ${s.label || "new stat"}`}
                render={(s, set) => (
                  <Grid>
                    <Field label="Value" value={s.value} onChange={(value) => set({ ...s, value })} />
                    <Field label="Label" value={s.label} onChange={(label) => set({ ...s, label })} />
                  </Grid>
                )}
              />
            </Section>
          )}
          {section === "experience" && (
            <Section title="Work experience" hint="Most recent first.">
              <ListEditor
                items={content.workExperience}
                onChange={(v) => update("workExperience", v)}
                create={() => ({ role: "", company: "", period: "", location: "", bullets: [] })}
                title={(w) => w.role || "New role"}
                subtitle={(w) => [w.company, w.period].filter(Boolean).join(" · ")}
                render={(w, set) => (
                  <>
                    <Grid>
                      <Field label="Role" value={w.role} onChange={(role) => set({ ...w, role })} />
                      <Field label="Company" value={w.company} onChange={(company) => set({ ...w, company })} />
                      <Field
                        label="Location"
                        value={w.location ?? ""}
                        onChange={(location) => set({ ...w, location })}
                      />
                    </Grid>
                    <PeriodPicker value={w.period} onChange={(period) => set({ ...w, period })} />
                    <LinesField
                      label="Bullet points (one per line)"
                      value={w.bullets}
                      onChange={(bullets) => set({ ...w, bullets })}
                      rows={5}
                    />
                  </>
                )}
              />
            </Section>
          )}
          {section === "achievements" && (
            <Section
              title="Achievements"
              hint="Competitions, hackathons and awards. Each one needs at least one evidence file (certificate, photo, slides) before you can save."
            >
              <ListEditor
                items={content.achievements}
                onChange={(v) => update("achievements", v)}
                create={(): Achievement => ({
                  title: "",
                  category: "Competition",
                  result: "",
                  organizer: "",
                  period: "",
                  location: "",
                  description: "",
                  evidence: [{ label: "Certificate", url: "" }],
                })}
                title={(a) => a.title || "New achievement"}
                subtitle={(a) =>
                  [a.category, a.result, hasEvidence(a) ? "" : "⚠ no evidence"].filter(Boolean).join(" · ")
                }
                render={(a, set) => (
                  <AchievementEditor achievement={a} set={set} education={content.resume.education} />
                )}
              />
            </Section>
          )}
          {section === "skills" && (
            <Section title="Skill groups" hint="Attach a certificate to make the card clickable.">
              <ListEditor
                items={content.skillGroups}
                onChange={(v) => update("skillGroups", v)}
                create={(): SkillGroup => ({ category: "", items: [] })}
                title={(g) => g.category || "New group"}
                subtitle={(g) => `${g.items.filter(Boolean).length} skills${g.certificate ? " · certificate" : ""}`}
                render={(g, set) => <SkillGroupEditor group={g} set={set} />}
              />
            </Section>
          )}
          {section === "resume" && <ResumeSection content={content} update={update} />}
          {section === "socials" && (
            <Section title="Socials" hint="The GitHub entry also powers the Terminal icon in the dock.">
              <ListEditor
                items={content.socials}
                onChange={(v) => update("socials", v)}
                create={() => ({ icon: "[web]", name: "", handle: "", href: "https://" })}
                title={(s) => s.name || "New link"}
                subtitle={(s) => s.handle}
                render={(s, set) => (
                  <Grid>
                    <Field label="Name" value={s.name} onChange={(name) => set({ ...s, name })} />
                    <Select
                      label="Icon"
                      value={s.icon}
                      options={
                        SOCIAL_ICONS.some((i) => i.value === s.icon)
                          ? SOCIAL_ICONS
                          : [...SOCIAL_ICONS, { value: s.icon, label: `Custom: ${s.icon}` }]
                      }
                      onChange={(icon) => set({ ...s, icon })}
                    />
                    <Field label="Handle" value={s.handle} onChange={(handle) => set({ ...s, handle })} />
                    <Field
                      label="Link"
                      value={s.href}
                      onChange={(href) => set({ ...s, href })}
                      placeholder="https://… or mailto:…"
                    />
                  </Grid>
                )}
              />
            </Section>
          )}
        </main>
      </div>
    </div>
    </BlobContext.Provider>
  );
}

// ---------------------------------------------------------------------------
// Section bodies
// ---------------------------------------------------------------------------

type SectionProps = {
  content: PortfolioContent;
  update: <K extends keyof PortfolioContent>(key: K, value: PortfolioContent[K]) => void;
};

function ProfileSection({ content, update }: SectionProps) {
  const p = content.profile;
  const set = (key: keyof typeof p) => (v: string) => update("profile", { ...p, [key]: v });
  return (
    <Section title="Profile" hint="Your identity across the site: dashboard hero, menu bar, dock, mobile header.">
      <Card>
        <Grid>
          <Field label="Full name" value={p.name} onChange={set("name")} hint="Used in the page title." />
          <Field label="Display name / alias" value={p.alias} onChange={set("alias")} hint="“Hi, I’m …” + initials." />
          <Field label="Handle" value={p.handle} onChange={set("handle")} />
          <Field label="Machine name" value={p.machine} onChange={set("machine")} hint="Status bar: handle@machine" />
          <Field label="Role" value={p.role} onChange={set("role")} />
          <Field label="Email" value={p.email} onChange={set("email")} />
        </Grid>
        <Field label="Eyebrow" value={p.eyebrow} onChange={set("eyebrow")} hint="Small amber line above your name." />
        <Field label="Lead paragraph" multiline rows={4} value={p.lead} onChange={set("lead")} />
        <Grid>
          <Field label="Headline" value={p.headline} onChange={set("headline")} />
          <Field label="Headline accent" value={p.headlineAccent} onChange={set("headlineAccent")} />
        </Grid>
        <Field label="Headline tail" value={p.headlineTail} onChange={set("headlineTail")} />
      </Card>
    </Section>
  );
}

function AboutSection({ content, update }: SectionProps) {
  const a = content.about;
  return (
    <Section title="About" hint="Intro on the About tab.">
      <Card>
        <Grid>
          <Field label="Tag" value={a.tag} onChange={(tag) => update("about", { ...a, tag })} />
          <Field label="Heading" value={a.heading} onChange={(heading) => update("about", { ...a, heading })} />
        </Grid>
      </Card>
      <h3 className="mb-2 mt-6 font-mono text-[0.75rem] uppercase tracking-wide text-muted">Paragraphs</h3>
      <ListEditor
        items={a.paragraphs}
        onChange={(paragraphs) => update("about", { ...a, paragraphs })}
        create={() => ""}
        title={(p, i) => (p ? p.slice(0, 70) + (p.length > 70 ? "…" : "") : `Paragraph ${i + 1}`)}
        render={(p, set) => <Field label="Text" multiline rows={5} value={p} onChange={set} />}
      />
    </Section>
  );
}

/** Generate the resume PDF from the current draft (unsaved edits included). */
async function fetchResume(draft: string, signal?: AbortSignal) {
  const res = await fetch("/admin/resume?inline=1", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: draft,
    signal,
  });
  if (!res.ok) {
    throw new Error(res.status === 401 ? "Session expired — sign in again." : "Could not generate the PDF.");
  }
  const name = /filename="([^"]+)"/.exec(res.headers.get("Content-Disposition") ?? "")?.[1] ?? "Resume.pdf";
  // Explicit type so the browser's PDF viewer renders it instead of saving it.
  const blob = new Blob([await res.arrayBuffer()], { type: "application/pdf" });
  return { blob, name };
}

function downloadBlob(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

/** Live, in-page PDF preview that re-renders (debounced) as the draft changes. */
function ResumePreview({ draft }: { draft: string }) {
  const [url, setUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const ctrl = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const { blob } = await fetchResume(draft, ctrl.signal);
        const next = URL.createObjectURL(blob);
        setUrl((prev) => {
          if (prev) URL.revokeObjectURL(prev);
          return next;
        });
        setError(null);
      } catch (err) {
        if (ctrl.signal.aborted) return;
        setError(err instanceof Error ? err.message : "Could not generate the PDF.");
      } finally {
        if (!ctrl.signal.aborted) setLoading(false);
      }
    }, 700);
    return () => {
      clearTimeout(timer);
      ctrl.abort();
    };
  }, [draft]);

  useEffect(() => () => setUrl((prev) => (prev && URL.revokeObjectURL(prev), null)), []);

  return (
    <div className="mt-4">
      <div className="mb-2 flex items-center justify-between font-mono text-[0.72rem] text-muted">
        <span>{loading ? "Updating preview…" : "Live preview — updates as you edit"}</span>
        {error && <span className="text-violet">{error}</span>}
      </div>
      <div className="relative overflow-hidden rounded-[3px] border border-line bg-white" style={{ aspectRatio: "210 / 297" }}>
        {url ? (
          <iframe key={url} src={`${url}#view=FitH&toolbar=0&navpanes=0`} title="Resume preview" className="h-full w-full" />
        ) : (
          <div className="flex h-full items-center justify-center font-mono text-[0.75rem] text-neutral-500">
            Generating…
          </div>
        )}
      </div>
      <p className="mt-2 font-mono text-[0.68rem] text-muted">
        Blank box? Some mobile browsers can&apos;t show PDFs inline. Use Download PDF instead.
      </p>
    </div>
  );
}

/** Things that commonly get a resume rejected or mis-parsed by an ATS. `pages` is null while counting. */
function atsChecks(c: PortfolioContent, pages: number | null) {
  const r = c.resume;
  const edu = r.education.filter((e) => e.degree.trim() || e.institution.trim());
  const badDates = [
    ...c.workExperience.filter((w) => isMalformedPeriod(w.period)).map((w) => w.role || w.company || "a job"),
    ...edu.filter((e) => isMalformedPeriod(e.period)).map((e) => e.degree || e.institution),
  ];
  const genericLocation = Boolean(r.location.trim()) && isGenericLocation(r.location);
  return [
    { ok: Boolean(c.profile.name.trim()), text: "Full name (Profile)" },
    { ok: /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(c.profile.email.trim()), text: "Valid email (Profile)" },
    { ok: Boolean(r.phone.trim()), text: "Phone number" },
    {
      ok: Boolean(r.location.trim()) && !genericLocation,
      text: genericLocation
        ? `Location too generic (“${r.location.trim()}”): use “City, State, Country”`
        : "Location as “City, State, Country”",
    },
    { ok: Boolean(r.title.trim()), text: "Target job title (match the job ad wording)" },
    { ok: Boolean((r.summary || c.profile.lead).trim()), text: "Objective" },
    { ok: edu.length > 0 && edu.every((e) => e.degree.trim() && e.period.trim()), text: "Education: degree name and dates" },
    { ok: c.skillGroups.some((g) => g.items.some((i) => i.trim())), text: "Skills listed as keywords" },
    {
      ok: c.workExperience.every((w) => w.period.trim() && w.bullets.some((b) => b.trim())),
      text: "Every job has dates and at least one bullet",
    },
    { ok: c.socials.some((s) => /linkedin\.com/i.test(s.href)), text: "LinkedIn URL (Socials)" },
    {
      ok: badDates.length === 0,
      text: badDates.length
        ? `Hyphenated/unclear dates in ${badDates.join(", ")}: write “Oct 2025 – Jan 2026”`
        : "Dates as “MMM YYYY – MMM YYYY”",
    },
    {
      ok: pages === null || pages <= 1,
      text:
        pages === null
          ? "Fits on one page (checking…)"
          : pages <= 1
            ? "Fits on one page"
            : `Runs to ${pages} pages: shorten project summaries or untick projects/skills below`,
    },
  ];
}

/** Lays the PDF out in the browser (debounced) to count its pages without a server round trip. */
function useResumePages(content: PortfolioContent) {
  const [pages, setPages] = useState<number | null>(null);
  useEffect(() => {
    let cancelled = false;
    const timer = setTimeout(async () => {
      try {
        const { renderResume } = await import("@/lib/resume");
        const result = await renderResume(content);
        if (!cancelled) setPages(result.pages);
      } catch {
        if (!cancelled) setPages(null);
      }
    }, 800);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [content]);
  return pages;
}

function ResumeSection({ content, update }: SectionProps) {
  const r = content.resume;
  const set = <K extends keyof typeof r>(key: K, v: (typeof r)[K]) => update("resume", { ...r, [key]: v });
  const [busy, setBusy] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const cleaned = useMemo(() => clean(content), [content]);
  const draft = useMemo(() => JSON.stringify(cleaned), [cleaned]);
  const pages = useResumePages(cleaned);
  const checks = atsChecks(content, pages);
  const missing = checks.filter((c) => !c.ok).length;
  const skills = orderedSkillGroups(content);
  const setGroup = (g: SkillGroup, next: SkillGroup) =>
    update("skillGroups", content.skillGroups.map((x) => (x === g ? next : x)));
  const moveSkill = (i: number, dir: -1 | 1) => {
    const next = [...skills];
    [next[i], next[i + dir]] = [next[i + dir], next[i]];
    set("skillOrder", next.map((g) => g.category));
  };
  const setProject = (i: number, next: Project) =>
    update("projects", content.projects.map((p, x) => (x === i ? next : p)));
  const setAchievement = (i: number, next: Achievement) =>
    update("achievements", content.achievements.map((a, x) => (x === i ? next : a)));
  // Achievements link to education by degree + institution; when exactly one entry is
  // renamed, move its links along so they don't silently fall back to the Awards section.
  const setEducation = (next: Education[]) => {
    const prev = r.education;
    set("education", next);
    if (next.length !== prev.length) return;
    const renamed = next
      .map((e, i) => [educationKey(prev[i]), educationKey(e)] as const)
      .filter(([from, to]) => from !== to);
    if (renamed.length !== 1) return;
    const [from, to] = renamed[0];
    if (content.achievements.some((a) => a.education === from)) {
      update("achievements", content.achievements.map((a) => (a.education === from ? { ...a, education: to } : a)));
    }
  };

  const download = async () => {
    setBusy(true);
    setError(null);
    try {
      const { blob, name } = await fetchResume(draft);
      downloadBlob(blob, name);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not generate the PDF.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Section
      title="Resume (PDF)"
      hint="An ATS-friendly, single-column PDF built from Profile, Skills, Experience, Projects, Achievements, Coursework and certificates, plus the fields below. Uses your current edits, even unsaved ones."
    >
      <Card>
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={download}
            disabled={busy}
            className="flex items-center gap-2 rounded-[3px] border border-cyan bg-cyan px-4 py-2 font-mono text-[0.8rem] font-semibold text-surface disabled:opacity-50"
          >
            <BsFileEarmarkPdf /> {busy ? "Generating…" : "Download PDF"}
          </button>
          <button
            onClick={() => setShowPreview((v) => !v)}
            aria-pressed={showPreview}
            className="rounded-[3px] border border-cyan/50 px-4 py-2 font-mono text-[0.8rem] text-cyan hover:bg-cyan/10"
          >
            {showPreview ? "Hide preview" : "Live preview"}
          </button>
          <span className={`font-mono text-[0.75rem] ${missing ? "text-amber" : "text-cyan"}`}>
            {missing ? `${missing} ATS item${missing === 1 ? "" : "s"} to fix` : "ATS checklist complete"}
          </span>
        </div>
        {error && <p className="mt-2 font-mono text-[0.72rem] text-violet">{error}</p>}
        {showPreview && <ResumePreview draft={draft} />}
        <ul className="mt-4 grid gap-1 sm:grid-cols-2">
          {checks.map((c) => (
            <li key={c.text} className={`font-mono text-[0.74rem] ${c.ok ? "text-muted" : "text-amber"}`}>
              {c.ok ? "✓" : "○"} {c.text}
            </li>
          ))}
        </ul>
      </Card>

      <h3 className="mb-2 mt-6 font-mono text-[0.75rem] uppercase tracking-wide text-muted">Contact &amp; objective</h3>
      <Card>
        <Grid>
          <Field
            label="Target job title"
            value={r.title}
            onChange={(v) => set("title", v)}
            placeholder="Network Engineer Intern"
            hint="Falls back to Profile role"
          />
          <Field label="Phone" value={r.phone} onChange={(v) => set("phone", v)} placeholder="+60 12-345 6789" />
          <Field label="Location" value={r.location} onChange={(v) => set("location", v)} placeholder="Ipoh, Perak, Malaysia" />
        </Grid>
        <Field
          label="Objective"
          multiline
          rows={3}
          value={r.summary}
          onChange={(v) => set("summary", v)}
          placeholder="Final-year Electronic Engineering student seeking a network engineering role, bringing MATLAB, Python and hands-on IT support experience."
          hint="1–2 lines: degree + skills matching the job ad. Falls back to Profile lead"
        />
        <Field
          label="Languages & additional info"
          value={r.additionalInfo}
          onChange={(v) => set("additionalInfo", v)}
          placeholder="Languages: English, Bahasa Malaysia | Own transport & valid driving license"
          hint="Optional, one line under Skills"
        />
        <label className="mb-1 flex cursor-pointer items-center gap-2 font-mono text-[0.78rem] text-fg">
          <input
            type="checkbox"
            checked={r.includeProjects}
            onChange={(e) => set("includeProjects", e.target.checked)}
            className="accent-[var(--cyan)]"
          />
          Include Projects section
        </label>
        <label className="flex cursor-pointer items-center gap-2 font-mono text-[0.78rem] text-fg">
          <input
            type="checkbox"
            checked={r.includeCoursework}
            onChange={(e) => set("includeCoursework", e.target.checked)}
            className="accent-[var(--cyan)]"
          />
          Include Relevant Coursework under Education
        </label>
        <label className="mt-1 flex cursor-pointer items-center gap-2 font-mono text-[0.78rem] text-fg">
          <input
            type="checkbox"
            checked={r.includeAchievements}
            onChange={(e) => set("includeAchievements", e.target.checked)}
            className="accent-[var(--cyan)]"
          />
          Include achievements (Awards &amp; Competitions, or under Education)
        </label>
      </Card>

      <h3 className="mb-2 mt-6 font-mono text-[0.75rem] uppercase tracking-wide text-muted">Skills in PDF</h3>
      <Card>
        <p className="mb-3 text-sm text-muted">
          Order and pick the categories most relevant to this job. Only affects the PDF, not the website.
        </p>
        {skills.length === 0 && <p className="font-mono text-[0.75rem] text-muted">No skill groups yet (Skills tab).</p>}
        <ul className="flex flex-col gap-1">
          {skills.map((g, i) => (
            <li key={`${g.category}-${i}`} className="flex items-center gap-2">
              <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-2 font-mono text-[0.78rem] text-fg">
                <input
                  type="checkbox"
                  checked={g.includeInPdf !== false}
                  onChange={(e) => setGroup(g, { ...g, includeInPdf: e.target.checked ? undefined : false })}
                  className="accent-[var(--cyan)]"
                />
                <span className={`truncate ${g.includeInPdf === false ? "text-muted line-through" : ""}`}>
                  {g.category || "Untitled group"}
                </span>
                <span className="shrink-0 text-[0.7rem] text-muted">
                  {g.items.filter((x) => x.trim()).length} skills
                </span>
              </label>
              <MiniButton label="Move up" onClick={() => moveSkill(i, -1)} disabled={i === 0}>
                <BsArrowUp />
              </MiniButton>
              <MiniButton label="Move down" onClick={() => moveSkill(i, 1)} disabled={i === skills.length - 1}>
                <BsArrowDown />
              </MiniButton>
            </li>
          ))}
        </ul>
      </Card>

      {r.includeProjects && (
        <>
          <h3 className="mb-2 mt-6 font-mono text-[0.75rem] uppercase tracking-wide text-muted">Projects in PDF</h3>
          <Card>
            <p className="mb-3 text-sm text-muted">
              Untick projects to leave out. A resume summary (1–2 short lines; one bullet per line) replaces the full
              description in the PDF only.
            </p>
            {content.projects.length === 0 && (
              <p className="font-mono text-[0.75rem] text-muted">No projects yet (Projects tab).</p>
            )}
            <div className="flex flex-col gap-3">
              {content.projects.map((p, i) => {
                const included = p.includeInPdf !== false;
                return (
                  <div key={i} className="rounded-[3px] border border-line p-3">
                    <label className="mb-2 flex cursor-pointer items-center gap-2 font-mono text-[0.78rem] text-fg">
                      <input
                        type="checkbox"
                        checked={included}
                        onChange={(e) => setProject(i, { ...p, includeInPdf: e.target.checked ? undefined : false })}
                        className="accent-[var(--cyan)]"
                      />
                      <span className={`truncate font-semibold ${included ? "" : "text-muted line-through"}`}>
                        {p.title || "Untitled project"}
                      </span>
                      <span className="ml-auto shrink-0 text-[0.7rem] text-muted">Include in PDF</span>
                    </label>
                    {included && (
                      <Field
                        label="Resume summary"
                        multiline
                        rows={2}
                        value={p.resumeSummary ?? ""}
                        onChange={(v) => setProject(i, { ...p, resumeSummary: v || undefined })}
                        placeholder={p.description.slice(0, 140) + (p.description.length > 140 ? "…" : "")}
                        hint="Optional. Empty = full description"
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </Card>
        </>
      )}

      {r.includeAchievements && (
        <>
          <h3 className="mb-2 mt-6 font-mono text-[0.75rem] uppercase tracking-wide text-muted">
            Achievements in PDF
          </h3>
          <Card>
            <p className="mb-3 text-sm text-muted">
              Untick to leave out. Link one to an Education entry to print it as a line under that degree; otherwise it
              goes in its own Awards &amp; Competitions section.
            </p>
            {content.achievements.length === 0 && (
              <p className="font-mono text-[0.75rem] text-muted">No achievements yet (Achievements tab).</p>
            )}
            <div className="flex flex-col gap-3">
              {content.achievements.map((a, i) => (
                <div key={i}>
                  <p className="mb-1.5 flex items-center gap-2 truncate text-sm font-semibold text-fg">
                    {a.title || "Untitled achievement"}
                    {!hasEvidence(a) && (
                      <span className="font-mono text-[0.7rem] font-normal text-amber">no evidence: not printed</span>
                    )}
                  </p>
                  <AchievementPdfControls
                    achievement={a}
                    set={(next) => setAchievement(i, next)}
                    education={r.education}
                  />
                </div>
              ))}
            </div>
          </Card>
        </>
      )}

      <h3 className="mb-2 mt-6 font-mono text-[0.75rem] uppercase tracking-wide text-muted">Education</h3>
      <ListEditor
        items={r.education}
        onChange={setEducation}
        create={() => ({ degree: "", institution: "", period: "", location: "", details: [] })}
        title={(e) => e.degree || e.institution || "New education"}
        subtitle={(e) => [e.institution, e.period].filter(Boolean).join(" · ")}
        render={(e, setE) => (
          <>
            <Grid>
              <Field
                label="Degree"
                value={e.degree}
                onChange={(degree) => setE({ ...e, degree })}
                placeholder="Bachelor of Engineering (Honours) …"
              />
              <Field label="Institution" value={e.institution} onChange={(institution) => setE({ ...e, institution })} />
              <Field label="Location" value={e.location ?? ""} onChange={(location) => setE({ ...e, location })} />
            </Grid>
            <PeriodPicker
              value={e.period}
              onChange={(period) => setE({ ...e, period })}
              presentLabel="Present (still studying)"
            />
            <LinesField
              label="Details (one per line) — CGPA if 3.5+, honours, awards"
              value={e.details}
              onChange={(details) => setE({ ...e, details })}
            />
          </>
        )}
      />
    </Section>
  );
}

function StatsHelper({ content }: { content: PortfolioContent }) {
  const hackathons = content.projects.filter((p) => p.tag.toLowerCase() === "hackathon").length;
  return (
    <p className="mb-4 font-mono text-[0.74rem] text-muted">
      For reference: {content.projects.length} projects, {hackathons} hackathon
      {hackathons === 1 ? "" : "s"}, {content.workExperience.length} roles,{" "}
      {content.achievements.length} achievement{content.achievements.length === 1 ? "" : "s"}.
    </p>
  );
}

function AchievementEditor({
  achievement: a,
  set,
  education,
}: {
  achievement: Achievement;
  set: (a: Achievement) => void;
  education: Education[];
}) {
  const proven = hasEvidence(a);
  return (
    <>
      <Grid>
        <Field
          label="Title"
          value={a.title}
          onChange={(title) => set({ ...a, title })}
          placeholder="AMD Developer Hackathon ACT II"
        />
        <Select
          label="Category"
          value={a.category}
          options={ACHIEVEMENT_CATEGORIES.map((c) => ({ value: c, label: c }))}
          onChange={(category) => set({ ...a, category: category as AchievementCategory })}
        />
        <Field
          label="Result"
          value={a.result}
          onChange={(result) => set({ ...a, result })}
          placeholder="Champion, Finalist, Participant…"
        />
        <Field
          label="Organizer"
          value={a.organizer}
          onChange={(organizer) => set({ ...a, organizer })}
          placeholder="AMD, UTAR, IEEE…"
        />
        <Field label="Location" value={a.location ?? ""} onChange={(location) => set({ ...a, location })} />
      </Grid>
      <PeriodPicker value={a.period} onChange={(period) => set({ ...a, period })} presentLabel="Ongoing" />
      <Field
        label="Description"
        multiline
        rows={3}
        value={a.description}
        onChange={(description) => set({ ...a, description })}
        placeholder="What you built or did, and with whom."
      />
      <AchievementPdfControls achievement={a} set={set} education={education} />
      <h3 className="mb-2 mt-4 flex items-center gap-2 font-mono text-[0.7rem] uppercase tracking-wide text-muted">
        Evidence of participation <span className="text-violet">*</span>
        {!proven && <span className="normal-case tracking-normal text-amber">required: upload at least one file</span>}
      </h3>
      <ListEditor
        items={a.evidence}
        onChange={(evidence) => set({ ...a, evidence })}
        create={() => ({ label: "", url: "" })}
        title={(f) => f.label || "New evidence"}
        subtitle={(f) => (f.url ? fileKind(f.url) : "no file yet")}
        render={(f, setF) => (
          <>
            <Field
              label="Label"
              value={f.label}
              onChange={(label) => setF({ ...f, label })}
              placeholder="Certificate, team photo, slides…"
            />
            <FileField
              label="File"
              accept={[...IMAGE_TYPES, PDF_TYPE, PPTX_TYPE]}
              hint="Image, PDF or PPTX"
              value={f.url || null}
              onChange={(url) => setF({ ...f, url: url ?? "" })}
            />
          </>
        )}
      />
    </>
  );
}

/** Resume-only switches for one achievement: include in the PDF, and where (standalone section or under a degree). */
function AchievementPdfControls({
  achievement: a,
  set,
  education,
}: {
  achievement: Achievement;
  set: (a: Achievement) => void;
  education: Education[];
}) {
  const included = a.includeInPdf !== false;
  const seen = new Set<string>();
  const options = [{ value: "", label: "Awards & Competitions section" }];
  for (const e of education) {
    if (!e.degree.trim() && !e.institution.trim()) continue;
    const key = educationKey(e);
    if (seen.has(key)) continue;
    seen.add(key);
    options.push({
      value: key,
      label: `Education: ${[e.degree.trim(), e.institution.trim()].filter(Boolean).join(", ")}`,
    });
  }
  const dangling = Boolean(a.education) && !seen.has(a.education!);
  if (dangling) options.push({ value: a.education!, label: "⚠ Removed education entry" });

  return (
    <div className="mb-1 rounded-[3px] border border-dashed border-line p-3">
      <label className="mb-3 flex cursor-pointer items-center gap-2 font-mono text-[0.78rem] text-fg">
        <input
          type="checkbox"
          checked={included}
          onChange={(e) => set({ ...a, includeInPdf: e.target.checked ? undefined : false })}
          className="accent-[var(--cyan)]"
        />
        Include in resume PDF
      </label>
      {included && (
        <>
          <Select
            label="Show in resume under"
            value={a.education ?? ""}
            options={options}
            onChange={(v) => set({ ...a, education: v || undefined })}
          />
          {dangling && (
            <p className="-mt-2 mb-2 font-mono text-[0.7rem] text-amber">
              That education entry no longer exists, so this prints in the Awards &amp; Competitions section.
            </p>
          )}
          {options.length === 1 && (
            <p className="-mt-2 mb-2 font-mono text-[0.7rem] text-muted">
              Add a degree under Resume (PDF) → Education to list this under it.
            </p>
          )}
        </>
      )}
    </div>
  );
}

function SkillGroupEditor({ group: g, set }: { group: SkillGroup; set: (g: SkillGroup) => void }) {
  const cert = g.certificate;
  return (
    <>
      <Field label="Category" value={g.category} onChange={(category) => set({ ...g, category })} />
      <LinesField label="Skills (one per line)" value={g.items} onChange={(items) => set({ ...g, items })} />
      <label className="mb-3 mt-1 flex cursor-pointer items-center gap-2 font-mono text-[0.78rem] text-fg">
        <input
          type="checkbox"
          checked={Boolean(cert)}
          onChange={(e) =>
            set({ ...g, certificate: e.target.checked ? { title: "", issuer: "", image: null } : undefined })
          }
          className="accent-[var(--cyan)]"
        />
        Has certificate
      </label>
      {cert && (
        <div className="rounded-[3px] border border-dashed border-line p-3">
          <Grid>
            <Field
              label="Certificate title"
              value={cert.title}
              onChange={(title) => set({ ...g, certificate: { ...cert, title } })}
            />
            <Field
              label="Issuer"
              value={cert.issuer}
              onChange={(issuer) => set({ ...g, certificate: { ...cert, issuer } })}
            />
          </Grid>
          <FileField
            label="Certificate file"
            accept={[...IMAGE_TYPES, PDF_TYPE]}
            hint="Image or PDF"
            value={cert.image}
            onChange={(image) => set({ ...g, certificate: { ...cert, image } })}
          />
        </div>
      )}
    </>
  );
}

function formatSavedAt(iso: string) {
  return new Date(iso).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
}

// ---------------------------------------------------------------------------
// History
// ---------------------------------------------------------------------------

function HistoryMenu({ onPick }: { onPick: (c: PortfolioContent, when: string) => void }) {
  const [open, setOpen] = useState(false);
  const [entries, setEntries] = useState<Awaited<ReturnType<typeof loadHistory>> | null>(null);
  const [loading, startLoading] = useTransition();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <IconButton
        label="Version history"
        onClick={() => {
          setOpen((o) => !o);
          startLoading(async () => setEntries(await loadHistory()));
        }}
      >
        <BsClockHistory />
      </IconButton>
      {open && (
        <div className="absolute right-0 top-full z-30 mt-2 w-72 rounded-md border border-line bg-surface p-2 shadow-xl">
          <p className="px-2 pb-2 font-mono text-[0.68rem] uppercase tracking-wide text-muted">Previous saves</p>
          {loading && !entries && <p className="px-2 py-1 text-sm text-muted">Loading…</p>}
          {entries?.length === 0 && <p className="px-2 py-1 text-sm text-muted">No earlier versions yet.</p>}
          <ul className="max-h-72 overflow-y-auto">
            {entries?.map((e) => {
              const when = new Date(e.savedAt).toLocaleString();
              return (
                <li key={e.savedAt}>
                  <button
                    onClick={() => {
                      onPick(e.content, when);
                      setOpen(false);
                    }}
                    className="w-full rounded-[3px] px-2 py-1.5 text-left font-mono text-[0.78rem] text-fg hover:bg-surface-2"
                  >
                    {when}
                  </button>
                </li>
              );
            })}
          </ul>
          <p className="px-2 pt-2 text-[0.7rem] leading-snug text-muted">
            Picking one loads it into the editor. Nothing changes on the site until you Save.
          </p>
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Form primitives
// ---------------------------------------------------------------------------

const inputCls =
  "w-full rounded-[3px] border border-line bg-surface-2 px-3 py-2 font-mono text-[0.85rem] text-fg outline-none transition-colors focus:border-cyan";

function Section({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="font-display text-3xl">{title}</h2>
      {hint && <p className="mb-5 mt-1 text-sm text-muted">{hint}</p>}
      {children}
    </section>
  );
}

function Card({ children }: { children: React.ReactNode }) {
  return <div className="rounded-md border border-line bg-surface p-4 sm:p-5">{children}</div>;
}

function Grid({ children }: { children: React.ReactNode }) {
  return <div className="grid gap-x-4 sm:grid-cols-2">{children}</div>;
}

function Label({ text, hint }: { text: string; hint?: string }) {
  return (
    <span className="mb-1 flex items-baseline justify-between gap-2 font-mono text-[0.7rem] uppercase tracking-wide text-muted">
      {text}
      {hint && <span className="normal-case tracking-normal text-muted/70">{hint}</span>}
    </span>
  );
}

function Field({
  label,
  value,
  onChange,
  multiline,
  rows = 3,
  placeholder,
  hint,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  multiline?: boolean;
  rows?: number;
  placeholder?: string;
  hint?: string;
}) {
  return (
    <label className="mb-3 block">
      <Label text={label} hint={hint} />
      {multiline ? (
        <textarea
          value={value}
          rows={rows}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
          className={`${inputCls} resize-y leading-relaxed`}
        />
      ) : (
        <input value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} className={inputCls} />
      )}
    </label>
  );
}

function LinesField({
  label,
  value,
  onChange,
  rows = 4,
}: {
  label: string;
  value: string[];
  onChange: (v: string[]) => void;
  rows?: number;
}) {
  return (
    <Field
      label={label}
      multiline
      rows={rows}
      value={value.join("\n")}
      onChange={(text) => onChange(text.split("\n"))}
    />
  );
}

/** Month + year dropdowns for one end of a period. Month "" = year only. */
type MonthYearDraft = { month: string; year: string };
type PeriodDraft = { start: MonthYearDraft; end: MonthYearDraft; present: boolean };

const emptyMY: MonthYearDraft = { month: "", year: "" };

function toDraft(value: string): PeriodDraft {
  const v = parsePeriod(value) ?? {};
  const my = (d?: PeriodValue["end"]): MonthYearDraft =>
    d && d !== "present" ? { month: d.month === undefined ? "" : String(d.month), year: String(d.year) } : emptyMY;
  return { start: my(v.start), end: my(v.end), present: v.end === "present" };
}

function fromDraft(d: PeriodDraft): string {
  // A side without a year isn't a date yet; a month alone is kept in the draft only.
  const ym = (x: MonthYearDraft) => (x.year ? { year: +x.year, month: x.month === "" ? undefined : +x.month } : undefined);
  return buildPeriod({ start: ym(d.start), end: d.present ? "present" : ym(d.end) });
}

/**
 * Period editor for experience and education: start and end as month + year
 * dropdowns (no day), plus "Present". Stores the canonical text, e.g.
 * "Oct 2025 – Jan 2026", so the website and PDF read it unchanged.
 */
function PeriodPicker({
  value,
  onChange,
  presentLabel = "Present (still working here)",
}: {
  value: string;
  onChange: (v: string) => void;
  presentLabel?: string;
}) {
  const [draft, setDraft] = useState(() => toDraft(value));
  const [synced, setSynced] = useState(value);
  // Resync when the value changes from outside (history restore, import), not from our own edits.
  if (value !== synced) {
    setSynced(value);
    if (value !== fromDraft(draft)) setDraft(toDraft(value));
  }

  const unparsed = value.trim() !== "" && parsePeriod(value) === null;
  const now = new Date().getFullYear();
  const years = new Set<number>();
  for (let y = now + 6; y >= now - 40; y--) years.add(y);
  for (const x of [draft.start.year, draft.end.year]) if (x) years.add(+x);
  const yearOptions = [...years].sort((a, b) => b - a);

  const update = (next: PeriodDraft) => {
    setDraft(next);
    const text = fromDraft(next);
    // Don't wipe unrecognised text until a date has actually been picked.
    if (unparsed && !text) return;
    setSynced(text);
    onChange(text);
  };

  const start = fromDraft({ ...draft, end: emptyMY, present: false });
  const endOnly = fromDraft({ start: draft.end, end: emptyMY, present: false });
  const key = (x: MonthYearDraft) => (x.year ? +x.year * 12 + (x.month === "" ? 0 : +x.month) : null);
  const s = key(draft.start);
  const e = key(draft.end);
  const backwards = !draft.present && s !== null && e !== null && e < s;

  const side = (label: string, which: "start" | "end", disabled = false) => {
    const v = draft[which];
    const set = (patch: Partial<MonthYearDraft>) => update({ ...draft, [which]: { ...v, ...patch } });
    return (
      <div className="min-w-0">
        <Label text={label} />
        <div className="flex gap-2">
          <select
            aria-label={`${label} month`}
            value={v.month}
            disabled={disabled}
            onChange={(ev) => set({ month: ev.target.value })}
            className={`${inputCls} disabled:opacity-40`}
          >
            <option value="">Month</option>
            {MONTHS.map((m, i) => (
              <option key={m} value={i}>
                {m}
              </option>
            ))}
          </select>
          <select
            aria-label={`${label} year`}
            value={v.year}
            disabled={disabled}
            onChange={(ev) => set({ year: ev.target.value })}
            className={`${inputCls} disabled:opacity-40`}
          >
            <option value="">Year</option>
            {yearOptions.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </div>
      </div>
    );
  };

  return (
    <div className="mb-3">
      <div className="grid gap-x-4 gap-y-3 sm:grid-cols-2">
        {side("Start", "start")}
        {side("End", "end", draft.present)}
      </div>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
        <label className="flex cursor-pointer items-center gap-2 font-mono text-[0.78rem] text-fg">
          <input
            type="checkbox"
            checked={draft.present}
            onChange={(ev) => update({ ...draft, present: ev.target.checked })}
            className="accent-[var(--cyan)]"
          />
          {presentLabel}
        </label>
        <span className="font-mono text-[0.72rem] text-muted">
          Shows as: <span className="text-fg">{value.trim() || "—"}</span>
        </span>
      </div>
      {unparsed && (
        <p className="mt-1 font-mono text-[0.7rem] text-amber">
          Current text isn&apos;t a recognised date. Pick a start and end to replace it.
        </p>
      )}
      {!unparsed && (draft.start.month !== "" && !draft.start.year) && (
        <p className="mt-1 font-mono text-[0.7rem] text-amber">Pick a start year.</p>
      )}
      {!unparsed && !draft.present && draft.end.month !== "" && !draft.end.year && (
        <p className="mt-1 font-mono text-[0.7rem] text-amber">Pick an end year.</p>
      )}
      {!start && endOnly && <p className="mt-1 font-mono text-[0.7rem] text-amber">Pick a start date.</p>}
      {backwards && <p className="mt-1 font-mono text-[0.7rem] text-amber">End is before start.</p>}
    </div>
  );
}

function Select({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (v: string) => void;
}) {
  return (
    <label className="mb-3 block">
      <Label text={label} />
      <select value={value} onChange={(e) => onChange(e.target.value)} className={inputCls}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}

/** Upload a file and return its public URL: Vercel Blob when connected, else the legacy Redis route (small images only). */
async function uploadFile(file: File, blobConfigured: boolean): Promise<string> {
  if (blobConfigured) {
    if (file.size > FILE_MAX_BYTES) throw new Error(`Files must be ${formatBytes(FILE_MAX_BYTES)} or smaller.`);
    const blob = await blobUpload(file.name, file, {
      access: "public",
      handleUploadUrl: "/admin/blob",
      contentType: file.type || undefined,
      multipart: file.size > 8 * 1024 * 1024,
    });
    return blob.url;
  }
  if (!IMAGE_TYPES.includes(file.type) || file.size > LEGACY_MAX_BYTES) {
    throw new Error("Without Vercel Blob connected, only images up to 3 MB can be uploaded.");
  }
  const body = new FormData();
  body.append("file", file);
  const res = await fetch("/admin/upload", { method: "POST", body });
  const json = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
  if (!res.ok || !json.url) throw new Error(json.error ?? "Upload failed.");
  return json.url;
}

function FileField({
  label,
  hint,
  accept,
  value,
  onChange,
}: {
  label: string;
  hint: string;
  accept: string[];
  value: string | null;
  onChange: (v: string | null) => void;
}) {
  const blobConfigured = useContext(BlobContext);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const kind = value ? fileKind(value) : null;
  const limit = blobConfigured ? formatBytes(FILE_MAX_BYTES) : "3 MB, images only";

  const upload = async (file: File) => {
    setUploading(true);
    setError(null);
    try {
      onChange(await uploadFile(file, blobConfigured));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="mb-1">
      <Label text={label} hint={`${hint}, up to ${limit}`} />
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
        <div className="flex h-28 w-full shrink-0 items-center justify-center overflow-hidden rounded-[3px] border border-line bg-surface-2 sm:w-44">
          {value && kind === "image" ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={value} alt="" className="h-full w-full object-contain" />
          ) : value ? (
            <a
              href={value}
              target="_blank"
              rel="noreferrer"
              className="flex flex-col items-center gap-1 font-mono text-[0.72rem] text-cyan hover:underline"
            >
              <span className="text-2xl">{kind === "pdf" ? "📄" : kind === "slides" ? "📊" : "📎"}</span>
              open {kind === "pdf" ? "PDF" : kind === "slides" ? "slides" : "file"} ↗
            </a>
          ) : (
            <span className="font-mono text-[0.7rem] text-muted">no file</span>
          )}
        </div>
        <div className="flex flex-1 flex-col gap-2">
          <input
            value={value ?? ""}
            placeholder="/media/… or https://…"
            onChange={(e) => onChange(e.target.value || null)}
            className={inputCls}
          />
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              disabled={uploading}
              className="rounded-[3px] border border-cyan/50 px-3 py-1.5 font-mono text-[0.75rem] text-cyan hover:bg-cyan/10 disabled:opacity-50"
            >
              {uploading ? "Uploading…" : "Upload file"}
            </button>
            {value && (
              <button
                type="button"
                onClick={() => onChange(null)}
                className="rounded-[3px] border border-line px-3 py-1.5 font-mono text-[0.75rem] text-muted hover:text-violet"
              >
                Remove
              </button>
            )}
          </div>
          {error && <p className="font-mono text-[0.72rem] text-violet">{error}</p>}
        </div>
      </div>
      <input
        ref={fileRef}
        type="file"
        accept={accept.join(",")}
        hidden
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) upload(f);
          e.target.value = "";
        }}
      />
    </div>
  );
}

function IconButton({
  label,
  children,
  onClick,
  type = "button",
}: {
  label: string;
  children: React.ReactNode;
  onClick?: () => void;
  type?: "button" | "submit";
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      title={label}
      aria-label={label}
      className="flex h-8 w-8 items-center justify-center rounded-[3px] border border-line text-[0.9rem] text-muted transition-colors hover:border-cyan hover:text-cyan"
    >
      {children}
    </button>
  );
}

/**
 * Generic list editor: collapsible cards with reorder / duplicate / delete.
 * Item identity is tracked with stable keys kept alongside the array, so
 * reordering doesn't remount (and lose focus in) the wrong card.
 */
let keySeq = 0;
const newKey = () => `k${keySeq++}`;

function ListEditor<T>({
  items,
  onChange,
  create,
  title,
  subtitle,
  render,
}: {
  items: T[];
  onChange: (items: T[]) => void;
  create: () => T;
  title: (item: T, index: number) => string;
  subtitle?: (item: T) => string;
  render: (item: T, set: (next: T) => void) => React.ReactNode;
}) {
  const [keys, setKeys] = useState<string[]>(() => items.map(newKey));
  const [openKey, setOpenKey] = useState<string | null>(null);
  // Lists are only ever changed through commit() below; wholesale replacements
  // (import / history) remount the editor, so keys and items stay aligned.
  const syncedKeys = keys;
  const nextKey = newKey;

  const commit = (nextItems: T[], nextKeys: string[]) => {
    setKeys(nextKeys);
    onChange(nextItems);
  };

  const move = (i: number, dir: -1 | 1) => {
    const j = i + dir;
    if (j < 0 || j >= items.length) return;
    const ni = [...items];
    const nk = [...syncedKeys];
    [ni[i], ni[j]] = [ni[j], ni[i]];
    [nk[i], nk[j]] = [nk[j], nk[i]];
    commit(ni, nk);
  };

  return (
    <div className="flex flex-col gap-2.5">
      {items.map((item, i) => {
        const key = syncedKeys[i];
        const isOpen = openKey === key;
        return (
          <div key={key} className={`rounded-md border bg-surface ${isOpen ? "border-cyan/40" : "border-line"}`}>
            <div className="flex items-center gap-2 px-3 py-2.5">
              <button
                onClick={() => setOpenKey(isOpen ? null : key)}
                className="flex min-w-0 flex-1 items-center gap-2 text-left"
              >
                <BsChevronDown
                  className={`shrink-0 text-[0.75rem] text-muted transition-transform ${isOpen ? "" : "-rotate-90"}`}
                />
                <span className="truncate text-sm font-semibold text-fg">{title(item, i)}</span>
                {subtitle && (
                  <span className="hidden truncate font-mono text-[0.72rem] text-muted sm:inline">{subtitle(item)}</span>
                )}
              </button>
              <MiniButton label="Move up" onClick={() => move(i, -1)} disabled={i === 0}>
                <BsArrowUp />
              </MiniButton>
              <MiniButton label="Move down" onClick={() => move(i, 1)} disabled={i === items.length - 1}>
                <BsArrowDown />
              </MiniButton>
              <MiniButton
                label="Duplicate"
                onClick={() => {
                  const k = nextKey();
                  commit(
                    [...items.slice(0, i + 1), structuredClone(item), ...items.slice(i + 1)],
                    [...syncedKeys.slice(0, i + 1), k, ...syncedKeys.slice(i + 1)],
                  );
                  setOpenKey(k);
                }}
              >
                <BsFiles />
              </MiniButton>
              <MiniButton
                label="Delete"
                danger
                onClick={() => {
                  if (!confirm(`Delete “${title(item, i)}”?`)) return;
                  commit(
                    items.filter((_, x) => x !== i),
                    syncedKeys.filter((_, x) => x !== i),
                  );
                }}
              >
                <BsTrash3 />
              </MiniButton>
            </div>
            {isOpen && (
              <div className="border-t border-line px-3 pb-2 pt-3 sm:px-4">
                {render(item, (next) => onChange(items.map((it, x) => (x === i ? next : it))))}
              </div>
            )}
          </div>
        );
      })}
      <button
        onClick={() => {
          const k = nextKey();
          commit([...items, create()], [...syncedKeys, k]);
          setOpenKey(k);
        }}
        className="flex items-center justify-center gap-2 rounded-md border border-dashed border-line py-2.5 font-mono text-[0.8rem] text-muted transition-colors hover:border-cyan hover:text-cyan"
      >
        <BsPlusLg /> Add
      </button>
    </div>
  );
}

function MiniButton({
  label,
  children,
  onClick,
  disabled,
  danger,
}: {
  label: string;
  children: React.ReactNode;
  onClick: () => void;
  disabled?: boolean;
  danger?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      title={label}
      aria-label={label}
      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-[3px] text-[0.8rem] text-muted transition-colors disabled:opacity-25 ${
        danger ? "hover:bg-violet/10 hover:text-violet" : "hover:bg-surface-2 hover:text-cyan"
      }`}
    >
      {children}
    </button>
  );
}
