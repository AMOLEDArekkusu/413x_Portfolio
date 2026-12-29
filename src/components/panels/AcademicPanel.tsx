"use client";

import { motion } from "motion/react";
import { BsBroadcast, BsCpu, BsShieldLock } from "react-icons/bs";
import { useContent } from "@/content/ContentProvider";
import { facts } from "@/lib/facts";
import { formatPeriod } from "@/lib/resumeFormat";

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
  const content = useContent();
  const { about, coursework, education } = content;

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="mx-auto max-w-4xl">
      <div className="mb-8">
        <p className="mb-1.5 font-mono text-[0.72rem] uppercase tracking-[0.12em] text-amber">
          {about.tag}
        </p>
        <h1 className="font-display text-3xl font-bold tracking-wide text-fg">{about.heading}</h1>
      </div>

      <motion.div variants={item} className="mb-8 max-w-2xl space-y-4">
        {about.paragraphs.map((p, i) => (
          <p key={i} className="text-sm leading-relaxed text-muted">
            {p}
          </p>
        ))}
      </motion.div>

      <motion.section variants={item} className="mb-8 rounded-md border border-line bg-surface p-6">
        <h2 className="mb-5 font-mono text-[0.8rem] font-semibold uppercase tracking-[0.06em] text-fg">
          &gt; quick_facts
        </h2>
        <dl className="space-y-4">
          {facts(content).map((f) => (
            <div key={f.q}>
              <dt className="font-semibold text-fg">{f.q}</dt>
              <dd className="mt-1 break-words text-sm leading-relaxed text-muted">{f.a}</dd>
            </div>
          ))}
        </dl>
      </motion.section>

      {education.some((e) => e.degree) && (
        <motion.section variants={item} className="mb-8 rounded-md border border-line bg-surface p-6">
          <h2 className="mb-5 font-mono text-[0.8rem] font-semibold uppercase tracking-[0.06em] text-fg">
            &gt; education
          </h2>
          {education.map((e) => (
            <div key={`${e.degree}-${e.institution}`}>
              <span className="font-mono text-[0.74rem] text-cyan">{formatPeriod(e.period)}</span>
              <h3 className="font-semibold text-fg">{e.degree || e.institution}</h3>
              {e.degree && <p className="mt-0.5 text-[0.8rem] text-muted">{e.institution}</p>}
            </div>
          ))}
        </motion.section>
      )}

      {coursework.length > 0 && (
      <motion.section variants={item} className="rounded-md border border-line bg-surface p-6">
        <h2 className="mb-5 font-mono text-[0.8rem] font-semibold uppercase tracking-[0.06em] text-fg">
          &gt; academic_path
        </h2>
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
                  <h3 className="font-semibold text-fg">{course.title}</h3>
                </div>
              </div>
            );
          })}
        </div>
      </motion.section>
      )}
    </motion.div>
  );
}
