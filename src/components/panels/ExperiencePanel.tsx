"use client";

import { motion } from "motion/react";
import { BsBriefcaseFill } from "react-icons/bs";
import { useContent } from "@/content/ContentProvider";

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } },
};

const item = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] as const } },
};

export function ExperiencePanel() {
  const { workExperience } = useContent();

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="mx-auto max-w-4xl">
      <div className="mb-8">
        <p className="mb-1.5 font-mono text-[0.72rem] uppercase tracking-[0.12em] text-amber">
          05 — Experience
        </p>
        <h1 className="font-display text-3xl font-bold tracking-wide text-fg">
          Work experience: where I&rsquo;ve worked.
        </h1>
      </div>

      <motion.div variants={item} className="rounded-md border border-line bg-surface p-6">
        <h2 className="mb-5 font-mono text-[0.8rem] font-semibold uppercase tracking-[0.06em] text-fg">
          &gt; work_history
        </h2>
        <div className="space-y-0">
          {workExperience.map((role, i) => {
            const last = i === workExperience.length - 1;
            return (
              <div key={`${role.company}-${role.role}`} className="relative flex gap-4">
                <div className="flex flex-col items-center">
                  <div className="z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-cyan/25 bg-cyan/8 text-cyan">
                    <BsBriefcaseFill className="text-[16px]" />
                  </div>
                  {!last && <div className="w-0.5 flex-1 bg-line" />}
                </div>
                <div className={last ? "" : "pb-7"}>
                  <span className="font-mono text-[0.74rem] text-cyan">{role.period}</span>
                  <h3 className="font-semibold text-fg">
                    {role.role} &middot; {role.company}
                  </h3>
                  {role.location && (
                    <p className="mt-0.5 text-[0.78rem] text-muted">{role.location}</p>
                  )}
                  {role.bullets.length > 0 && (
                    <ul className="mt-2 list-disc space-y-1 pl-4 text-sm leading-relaxed text-muted">
                      {role.bullets.map((b, bi) => (
                        <li key={bi}>{b}</li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </motion.div>
    </motion.div>
  );
}
