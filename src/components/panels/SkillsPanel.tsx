"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useContent } from "@/content/ContentProvider";
import type { SkillGroup } from "@/content/types";
import { fileKind } from "@/lib/files";

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.09 } },
};

const item = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] as const } },
};

const accents = [
  { dot: "bg-cyan", ring: "border-cyan/25", text: "text-cyan" },
  { dot: "bg-violet", ring: "border-violet/25", text: "text-violet" },
  { dot: "bg-amber", ring: "border-amber/25", text: "text-amber" },
];

export function SkillsPanel() {
  const { skillGroups } = useContent();

  const [activeCert, setActiveCert] = useState<SkillGroup["certificate"] | null>(null);

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="mx-auto max-w-4xl">
      <div className="mb-8">
        <p className="mb-1.5 font-mono text-[0.72rem] uppercase tracking-[0.12em] text-amber">
          03 — Skills
        </p>
        <h2 className="font-display text-3xl font-bold tracking-wide text-fg">The toolbox.</h2>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {skillGroups.map((group, i) => {
          const accent = accents[i % accents.length];
          const hasCert = Boolean(group.certificate);
          return (
            <motion.div
              key={group.category}
              variants={item}
              role={hasCert ? "button" : undefined}
              tabIndex={hasCert ? 0 : undefined}
              onClick={hasCert ? () => setActiveCert(group.certificate!) : undefined}
              onKeyDown={
                hasCert
                  ? (e) => {
                      if (e.key === "Enter" || e.key === " ") setActiveCert(group.certificate!);
                    }
                  : undefined
              }
              className={`rounded-md border bg-surface p-5 ${accent.ring} ${
                hasCert ? "cursor-pointer transition-colors hover:bg-surface-2" : ""
              }`}
            >
              <div className="mb-3.5 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className={`h-2 w-2 rounded-[1px] ${accent.dot}`} />
                  <h4 className="font-mono text-[0.78rem] font-semibold uppercase tracking-[0.06em] text-fg">
                    {group.category}
                  </h4>
                </div>
                {hasCert && (
                  <span className="font-mono text-[0.65rem] uppercase tracking-wide text-muted">
                    🏆 certificate
                  </span>
                )}
              </div>
              <div className="flex flex-wrap gap-x-3 gap-y-1.5">
                {group.items.map((skill) => (
                  <span
                    key={skill}
                    className={`font-mono text-[0.78rem] ${accent.text} before:content-['['] before:text-line after:content-[']'] after:text-line`}
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </motion.div>
          );
        })}
      </div>

      <AnimatePresence>
        {activeCert && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setActiveCert(null)}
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
              className={`fixed left-1/2 top-1/2 z-50 ${
                activeCert.image && fileKind(activeCert.image) === "pdf" ? "w-[min(44rem,92vw)]" : "w-[min(28rem,90vw)]"
              } -translate-x-1/2 -translate-y-1/2 rounded-md border border-line bg-surface p-5 shadow-2xl`}
            >
              <div className="mb-4 flex items-start justify-between gap-3">
                <div>
                  <p className="mb-1 font-mono text-[0.65rem] uppercase tracking-widest text-muted">
                    Certificate of completion
                  </p>
                  <h4 className="font-display text-lg font-bold text-fg">{activeCert.title}</h4>
                  <p className="mt-0.5 font-mono text-[0.72rem] text-muted">{activeCert.issuer}</p>
                </div>
                <button
                  onClick={() => setActiveCert(null)}
                  aria-label="Close certificate"
                  className="flex h-6 w-6 shrink-0 items-center justify-center rounded-[3px] border border-line text-fg text-xs font-bold"
                >
                  ✕
                </button>
              </div>

              {activeCert.image && fileKind(activeCert.image) === "pdf" ? (
                <>
                  <iframe
                    src={activeCert.image}
                    title={`${activeCert.title} certificate`}
                    className="h-[60vh] w-full rounded-[3px] border border-line bg-surface-2"
                  />
                  <a
                    href={activeCert.image}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-3 inline-block font-mono text-[0.75rem] text-cyan hover:underline"
                  >
                    Open PDF ↗
                  </a>
                </>
              ) : activeCert.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={activeCert.image}
                  alt={`${activeCert.title} certificate`}
                  className="w-full rounded-[3px] border border-line"
                />
              ) : (
                <div className="flex h-40 flex-col items-center justify-center gap-1.5 rounded-[3px] border border-dashed border-line bg-surface-2 text-center">
                  <span className="text-xl">📄</span>
                  <p className="font-mono text-[0.7rem] text-muted">
                    Certificate image not uploaded yet —
                    <br />
                    add it from the admin portal.
                  </p>
                </div>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
