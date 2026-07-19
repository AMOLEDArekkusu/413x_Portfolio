"use client";

import { motion } from "motion/react";
import { profile, stats } from "@/content/profile";

const container = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.09, delayChildren: 0.1 },
  },
};

const item = {
  hidden: { opacity: 0, y: 28 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] as const },
  },
};

export function Hero() {
  return (
    <section
      id="top"
      className="relative overflow-hidden px-6 pt-32 pb-20 sm:px-10 sm:pt-40"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute -right-24 top-24 h-72 w-72 rounded-full bg-lime/40 blur-3xl sm:h-96 sm:w-96"
      />

      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="relative mx-auto max-w-6xl"
      >
        <motion.p
          variants={item}
          className="mb-6 inline-flex items-center gap-2 rounded-full border border-ink px-4 py-1.5 font-mono text-[11px] uppercase tracking-[0.25em]"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-accent" />
          Portfolio — {profile.school}
        </motion.p>

        <motion.h1
          variants={item}
          className="font-display text-[15vw] font-medium leading-[0.92] tracking-tight sm:text-[8.5rem] lg:text-[9.5rem]"
        >
          {profile.name.split(" ")[0]}
          <br />
          <span className="italic text-accent">{profile.name.split(" ").slice(1).join(" ")}</span>
        </motion.h1>

        <motion.div
          variants={item}
          className="mt-10 grid gap-8 sm:mt-14 sm:grid-cols-[1.3fr_1fr] sm:items-end"
        >
          <p className="max-w-xl font-display text-2xl leading-snug sm:text-3xl">
            {profile.tagline}
          </p>

          <div className="flex flex-col gap-3 font-mono text-sm text-ink-soft sm:items-end sm:text-right">
            <span>{profile.role}</span>
            <span>{profile.location}</span>
            <a
              href={`mailto:${profile.email}`}
              className="inline-flex items-center gap-2 font-bold text-ink underline decoration-accent decoration-2 underline-offset-4 hover:text-accent"
            >
              {profile.email}
            </a>
          </div>
        </motion.div>

        <motion.div
          variants={item}
          className="relative mt-16 grid grid-cols-2 gap-x-6 gap-y-8 border-y border-ink py-8 sm:mt-20 sm:grid-cols-4"
        >
          {stats.map((stat) => (
            <div key={stat.label}>
              <p className="font-display text-4xl font-semibold sm:text-5xl">{stat.value}</p>
              <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.15em] text-ink-soft">
                {stat.label}
              </p>
            </div>
          ))}

          <div className="absolute -right-2 -top-9 hidden rotate-6 items-center justify-center rounded-full bg-ink px-5 py-3 font-mono text-[11px] font-bold uppercase tracking-[0.15em] text-paper shadow-[3px_3px_0_var(--accent)] sm:flex">
            Open to summer roles
          </div>
        </motion.div>
      </motion.div>
    </section>
  );
}
