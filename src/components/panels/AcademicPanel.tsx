"use client";

import { motion } from "motion/react";
import { BsBroadcast, BsCpu, BsShieldLock } from "react-icons/bs";
import { useContent } from "@/content/ContentProvider";

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } },
};

const item = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] as const } },
};

const courseIcon: Record<string, typeof BsBroadcast> = {
  FYP: BsBroadcast,
  UCCD2063: BsCpu,
  UCCN3084: BsShieldLock,
};

export function AcademicPanel() {
  const { about, coursework } = useContent();

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="mx-auto max-w-4xl">
      <div className="mb-8">
        <p className="mb-1.5 font-mono text-[0.72rem] uppercase tracking-[0.12em] text-amber">
          {about.tag}
        </p>
        <h2 className="font-display text-3xl font-bold tracking-wide text-fg">{about.heading}</h2>
      </div>

      <motion.div variants={item} className="mb-8 max-w-2xl space-y-4">
        {about.paragraphs.map((p, i) => (
          <p key={i} className="text-sm leading-relaxed text-muted">
            {p}
          </p>
        ))}
      </motion.div>

      <motion.div variants={item} className="rounded-md border border-line bg-surface p-6">
        <h3 className="mb-5 font-mono text-[0.8rem] font-semibold uppercase tracking-[0.06em] text-fg">
          &gt; academic_path
        </h3>
        <div className="space-y-0">
          {coursework.map((course, i) => {
            const Icon = courseIcon[course.code] ?? BsCpu;
            const last = i === coursework.length - 1;
            return (
              <div key={course.code} className="relative flex gap-4">
                <div className="flex flex-col items-center">
                  <div className="z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-cyan/25 bg-cyan/8 text-cyan">
                    <Icon className="text-[18px]" />
                  </div>
                  {!last && <div className="w-0.5 flex-1 bg-line" />}
                </div>
                <div className={last ? "" : "pb-7"}>
                  <span className="font-mono text-[0.74rem] text-cyan">{course.code}</span>
                  <h4 className="font-semibold text-fg">{course.title}</h4>
                </div>
              </div>
            );
          })}
        </div>
      </motion.div>
    </motion.div>
  );
}
