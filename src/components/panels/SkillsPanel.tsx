"use client";

import { motion } from "motion/react";
import { skillGroups } from "@/content/profile";

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.09 } },
};

const item = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] as const } },
};

const accents = [
  { dot: "bg-cyan", ring: "border-cyan/20", chip: "bg-cyan/8 text-fg" },
  { dot: "bg-violet", ring: "border-violet/20", chip: "bg-violet/8 text-fg" },
  { dot: "bg-amber", ring: "border-amber/20", chip: "bg-amber/8 text-fg" },
];

export function SkillsPanel() {
  return (
    <motion.div variants={container} initial="hidden" animate="show" className="mx-auto max-w-4xl">
      <div className="mb-8">
        <p className="mb-1.5 font-mono text-[0.72rem] uppercase tracking-[0.12em] text-amber">
          03 — Skills
        </p>
        <h2 className="font-display text-2xl font-bold text-fg">The toolbox.</h2>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {skillGroups.map((group, i) => {
          const accent = accents[i % accents.length];
          return (
            <motion.div
              key={group.category}
              variants={item}
              className={`rounded-2xl border bg-white/40 dark:bg-white/5 p-5 backdrop-blur-xl ${accent.ring}`}
            >
              <div className="mb-3.5 flex items-center gap-2">
                <span className={`h-2 w-2 rounded-full ${accent.dot}`} />
                <h4 className="font-mono text-[0.78rem] font-semibold uppercase tracking-[0.06em] text-fg">
                  {group.category}
                </h4>
              </div>
              <div className="flex flex-wrap gap-2">
                {group.items.map((skill) => (
                  <span key={skill} className={`rounded-md px-2.5 py-1.5 text-[0.8rem] ${accent.chip}`}>
                    {skill}
                  </span>
                ))}
              </div>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}
