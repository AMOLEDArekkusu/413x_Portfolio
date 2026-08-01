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
  { dot: "bg-cyan", ring: "border-cyan/25", text: "text-cyan" },
  { dot: "bg-violet", ring: "border-violet/25", text: "text-violet" },
  { dot: "bg-amber", ring: "border-amber/25", text: "text-amber" },
];

export function SkillsPanel() {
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
          return (
            <motion.div
              key={group.category}
              variants={item}
              className={`rounded-md border bg-surface p-5 ${accent.ring}`}
            >
              <div className="mb-3.5 flex items-center gap-2">
                <span className={`h-2 w-2 rounded-[1px] ${accent.dot}`} />
                <h4 className="font-mono text-[0.78rem] font-semibold uppercase tracking-[0.06em] text-fg">
                  {group.category}
                </h4>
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
    </motion.div>
  );
}
