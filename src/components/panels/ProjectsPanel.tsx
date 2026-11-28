"use client";

import { motion } from "motion/react";
import { BsFileEarmarkImage, BsFileEarmarkPdf, BsFileEarmarkSlides } from "react-icons/bs";
import { useContent } from "@/content/ContentProvider";
import { fileKind } from "@/lib/files";

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07 } },
};

const item = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] as const } },
};

const statusStyle: Record<string, string> = {
  "In progress": "text-amber",
  Complete: "text-cyan",
  Submitted: "text-violet",
};

export function ProjectsPanel() {
  const { projects } = useContent();

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="mx-auto max-w-4xl">
      <div className="mb-8">
        <p className="mb-1.5 font-mono text-[0.72rem] uppercase tracking-[0.12em] text-amber">
          02 — Projects
        </p>
        <h2 className="font-display text-3xl font-bold tracking-wide text-fg">
          What I&rsquo;ve actually shipped.
        </h2>
        <p className="mt-2 text-sm text-muted">
          Research tooling, hackathon builds, and coursework — in roughly the order I built them.
        </p>
      </div>

      <div className="flex flex-col gap-4">
        {projects.map((project) => (
          <motion.div
            key={project.title}
            variants={item}
            className="rounded-md border border-line bg-surface p-6 transition-colors hover:border-cyan/40"
          >
            <div className="mb-2 flex flex-wrap items-center gap-3">
              <span className="font-mono text-[0.72rem] uppercase tracking-[0.06em] text-cyan">
                {project.tag}
              </span>
              <span className={`font-mono text-[0.68rem] uppercase tracking-wide ${statusStyle[project.status]}`}>
                [{project.status}]
              </span>
            </div>
            <h3 className="mb-2 text-lg font-bold text-fg">{project.title}</h3>
            <p className="mb-4 text-sm leading-relaxed text-muted">{project.description}</p>
            <div className="flex flex-wrap gap-x-3 gap-y-1.5">
              {project.pills.map((pill) => (
                <span
                  key={pill}
                  className="font-mono text-[0.72rem] text-muted before:content-['['] before:text-line after:content-[']'] after:text-line"
                >
                  {pill}
                </span>
              ))}
            </div>
            {project.attachments && project.attachments.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-2 border-t border-line pt-4">
                {project.attachments.map((file) => {
                  const kind = fileKind(file.url);
                  return (
                    <a
                      key={file.url}
                      href={file.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-[3px] border border-line px-3 py-1.5 font-mono text-[0.75rem] text-fg transition-colors hover:border-cyan hover:text-cyan"
                    >
                      {kind === "slides" ? <BsFileEarmarkSlides /> : kind === "image" ? <BsFileEarmarkImage /> : <BsFileEarmarkPdf />}
                      {file.label || (kind === "slides" ? "Slides" : kind === "image" ? "Image" : "Document")}
                      <span className="text-muted">↗</span>
                    </a>
                  );
                })}
              </div>
            )}
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
