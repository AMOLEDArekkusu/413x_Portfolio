"use client";

import { motion } from "motion/react";
import { projects } from "@/content/profile";

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07 } },
};

const item = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] as const } },
};

const statusStyle: Record<string, string> = {
  "In progress": "text-amber bg-amber/10 border-amber/25",
  Complete: "text-cyan bg-cyan/10 border-cyan/25",
  Submitted: "text-violet bg-violet/10 border-violet/25",
};

export function ProjectsPanel() {
  return (
    <motion.div variants={container} initial="hidden" animate="show" className="mx-auto max-w-4xl">
      <div className="mb-8">
        <p className="mb-1.5 font-mono text-[0.72rem] uppercase tracking-[0.12em] text-amber">
          02 — Projects
        </p>
        <h2 className="font-display text-2xl font-bold text-fg">What I&rsquo;ve actually shipped.</h2>
        <p className="mt-2 text-sm text-muted">
          Research tooling, hackathon builds, and coursework — in roughly the order I built them.
        </p>
      </div>

      <div className="flex flex-col gap-4">
        {projects.map((project) => (
          <motion.div
            key={project.title}
            variants={item}
            className="rounded-2xl border border-white/50 dark:border-white/10 bg-white/40 dark:bg-white/5 p-6 backdrop-blur-xl transition-colors hover:bg-white/55 dark:hover:bg-white/8"
          >
            <div className="mb-2 flex flex-wrap items-center gap-3">
              <span className="font-mono text-[0.72rem] uppercase tracking-[0.06em] text-cyan">
                {project.tag}
              </span>
              <span className={`rounded-full border px-2.5 py-0.5 font-mono text-[0.68rem] ${statusStyle[project.status]}`}>
                {project.status}
              </span>
            </div>
            <h3 className="mb-2 text-lg font-bold text-fg">{project.title}</h3>
            <p className="mb-4 text-sm leading-relaxed text-muted">{project.description}</p>
            <div className="flex flex-wrap gap-2">
              {project.pills.map((pill) => (
                <span
                  key={pill}
                  className="rounded-full border border-line bg-white/60 dark:bg-white/8 px-2.5 py-1 font-mono text-[0.7rem] text-fg"
                >
                  {pill}
                </span>
              ))}
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
