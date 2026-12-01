"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  BsAwardFill,
  BsFileEarmarkImage,
  BsFileEarmarkPdf,
  BsFileEarmarkSlides,
  BsTrophyFill,
} from "react-icons/bs";
import { useContent } from "@/content/ContentProvider";
import { hasEvidence, type Attachment } from "@/content/types";
import { fileKind } from "@/lib/files";

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07 } },
};

const item = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] as const } },
};

const categoryStyle: Record<string, string> = {
  Competition: "text-amber border-amber/30 bg-amber/8",
  Hackathon: "text-cyan border-cyan/30 bg-cyan/8",
  Award: "text-violet border-violet/30 bg-violet/8",
  Scholarship: "text-violet border-violet/30 bg-violet/8",
  Other: "text-muted border-line bg-surface-2",
};

type Viewing = { title: string; file: Attachment };

export function AchievementsPanel() {
  const { achievements } = useContent();
  // Evidence is required: entries without a file stay hidden until one is uploaded in /admin.
  const shown = achievements.filter(hasEvidence);
  const [viewing, setViewing] = useState<Viewing | null>(null);

  useEffect(() => {
    if (!viewing) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setViewing(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [viewing]);

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="mx-auto max-w-4xl">
      <div className="mb-8">
        <p className="mb-1.5 font-mono text-[0.72rem] uppercase tracking-[0.12em] text-amber">
          06 — Achievements
        </p>
        <h2 className="font-display text-3xl font-bold tracking-wide text-fg">Competitions &amp; awards.</h2>
        <p className="mt-2 text-sm text-muted">Every entry links to evidence of taking part.</p>
      </div>

      {shown.length === 0 ? (
        <motion.div
          variants={item}
          className="flex flex-col items-center gap-2 rounded-md border border-dashed border-line bg-surface p-10 text-center"
        >
          <BsTrophyFill className="text-2xl text-muted" />
          <p className="font-mono text-[0.78rem] text-muted">No achievements published yet.</p>
        </motion.div>
      ) : (
        <div className="flex flex-col gap-4">
          {shown.map((a, i) => (
            <motion.div
              key={`${a.title}-${i}`}
              variants={item}
              className="flex gap-4 rounded-md border border-line bg-surface p-6 transition-colors hover:border-cyan/40"
            >
              <div className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-md border border-amber/25 bg-amber/8 text-amber sm:flex">
                <BsAwardFill className="text-[18px]" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="mb-2 flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-[3px] border px-1.5 py-0.5 font-mono text-[0.66rem] uppercase tracking-[0.06em] ${
                      categoryStyle[a.category] ?? categoryStyle.Other
                    }`}
                  >
                    {a.category}
                  </span>
                  {a.result && (
                    <span className="font-mono text-[0.72rem] uppercase tracking-wide text-cyan">[{a.result}]</span>
                  )}
                  {a.period && <span className="font-mono text-[0.72rem] text-muted">{a.period}</span>}
                </div>
                <h3 className="text-lg font-bold text-fg">{a.title}</h3>
                {(a.organizer || a.location) && (
                  <p className="mt-0.5 text-[0.8rem] text-muted">
                    {[a.organizer, a.location].filter(Boolean).join(" · ")}
                  </p>
                )}
                {a.description && <p className="mt-3 text-sm leading-relaxed text-muted">{a.description}</p>}
                <div className="mt-4 flex flex-wrap gap-2 border-t border-line pt-4">
                  {a.evidence
                    .filter((f) => f.url.trim())
                    .map((file) => (
                      <EvidenceButton key={file.url} file={file} onView={() => setViewing({ title: a.title, file })} />
                    ))}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      <AnimatePresence>{viewing && <EvidenceModal viewing={viewing} onClose={() => setViewing(null)} />}</AnimatePresence>
    </motion.div>
  );
}

function EvidenceButton({ file, onView }: { file: Attachment; onView: () => void }) {
  const kind = fileKind(file.url);
  const Icon = kind === "slides" ? BsFileEarmarkSlides : kind === "image" ? BsFileEarmarkImage : BsFileEarmarkPdf;
  const label = file.label || (kind === "slides" ? "Slides" : kind === "image" ? "Photo" : "Document");
  const cls =
    "inline-flex items-center gap-1.5 rounded-[3px] border border-line px-3 py-1.5 font-mono text-[0.75rem] text-fg transition-colors hover:border-cyan hover:text-cyan";

  // Images and PDFs preview in place; anything else (e.g. PPTX) opens in a new tab.
  if (kind === "image" || kind === "pdf") {
    return (
      <button type="button" onClick={onView} className={cls}>
        <Icon />
        {label}
      </button>
    );
  }
  return (
    <a href={file.url} target="_blank" rel="noreferrer" className={cls}>
      <Icon />
      {label}
      <span className="text-muted">↗</span>
    </a>
  );
}

function EvidenceModal({ viewing, onClose }: { viewing: Viewing; onClose: () => void }) {
  const { title, file } = viewing;
  const pdf = fileKind(file.url) === "pdf";
  return (
    <>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
        onClick={onClose}
        className="fixed inset-0 z-50"
        style={{ background: "rgba(0,0,0,0.4)" }}
      />
      <motion.div
        initial={{ opacity: 0, y: 12, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 8, scale: 0.97 }}
        transition={{ type: "spring", damping: 28, stiffness: 320 }}
        role="dialog"
        aria-modal="true"
        aria-label={`${title} evidence`}
        className={`fixed left-1/2 top-1/2 z-50 ${
          pdf ? "w-[min(44rem,92vw)]" : "w-[min(36rem,92vw)]"
        } -translate-x-1/2 -translate-y-1/2 rounded-md border border-line bg-surface p-5 shadow-2xl`}
      >
        <div className="mb-4 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="mb-1 font-mono text-[0.65rem] uppercase tracking-widest text-muted">
              Evidence{file.label ? ` — ${file.label}` : ""}
            </p>
            <h4 className="font-display text-lg font-bold text-fg">{title}</h4>
          </div>
          <button
            onClick={onClose}
            aria-label="Close evidence"
            className="flex h-6 w-6 shrink-0 items-center justify-center rounded-[3px] border border-line text-xs font-bold text-fg"
          >
            ✕
          </button>
        </div>
        {pdf ? (
          <iframe
            src={file.url}
            title={`${title} evidence`}
            className="h-[60vh] w-full rounded-[3px] border border-line bg-surface-2"
          />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={file.url}
            alt={`${title} evidence`}
            className="max-h-[65vh] w-full rounded-[3px] border border-line object-contain"
          />
        )}
        <a
          href={file.url}
          target="_blank"
          rel="noreferrer"
          className="mt-3 inline-block font-mono text-[0.75rem] text-cyan hover:underline"
        >
          Open in new tab ↗
        </a>
      </motion.div>
    </>
  );
}
