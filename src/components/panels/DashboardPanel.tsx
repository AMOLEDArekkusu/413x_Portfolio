"use client";

import { motion } from "motion/react";
import { BsArrowUpRight } from "react-icons/bs";
import { AntennaArray } from "@/components/AntennaArray";
import { profile, stats, projects, skillGroups } from "@/content/profile";
import { initials } from "@/lib/initials";
import type { TabId } from "@/components/shell/tabs";

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08, delayChildren: 0.05 } },
};

const item = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] as const } },
};

const allSkills = Array.from(new Set(skillGroups.flatMap((g) => g.items)));
const featured = projects[0];

export function DashboardPanel({ onNavigate }: { onNavigate: (tab: TabId) => void }) {
  return (
    <motion.div variants={container} initial="hidden" animate="show" className="mx-auto max-w-4xl">
      {/* Hero */}
      <motion.div variants={item} className="mb-10 flex items-center gap-6 sm:gap-8">
        <div className="relative hidden h-20 w-20 shrink-0 sm:block sm:h-24 sm:w-24">
          <div className="absolute inset-0 rounded-full border-2 border-cyan/25 animate-pulse" />
          <div className="flex h-full w-full items-center justify-center rounded-full border-4 border-surface bg-gradient-to-br from-cyan/15 to-violet/15 font-mono text-xl font-bold text-cyan shadow-lg sm:text-2xl">
            {initials(profile.alias)}
          </div>
        </div>
        <div>
          <p className="mb-1 font-mono text-[0.72rem] uppercase tracking-[0.12em] text-amber">
            {profile.eyebrow}
          </p>
          <h1 className="font-display text-[1.7rem] font-bold leading-tight text-fg sm:text-[2.1rem]">
            Hi, I&rsquo;m {profile.alias}
          </h1>
          <p className="mt-1 text-[0.98rem] text-muted">{profile.role}</p>
        </div>
      </motion.div>

      <motion.p variants={item} className="mb-8 max-w-2xl text-[0.98rem] leading-relaxed text-muted">
        {profile.lead}
      </motion.p>

      <motion.div variants={item} className="mb-10 flex flex-wrap gap-3">
        <button
          onClick={() => onNavigate("projects")}
          className="inline-flex items-center gap-2 rounded-full bg-cyan px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-transform hover:-translate-y-0.5"
        >
          See the work
        </button>
        <button
          onClick={() => onNavigate("elsewhere")}
          className="inline-flex items-center gap-2 rounded-full border border-line bg-white/40 dark:bg-white/5 px-5 py-2.5 text-sm font-semibold text-fg transition-colors hover:border-cyan hover:text-cyan"
        >
          Find me elsewhere
        </button>
      </motion.div>

      {/* Bento grid */}
      <div className="grid grid-cols-1 gap-5 @2xl:grid-cols-12">
        <motion.div
          variants={item}
          className="rounded-2xl border border-white/50 dark:border-white/10 bg-white/40 dark:bg-white/5 p-6 backdrop-blur-xl @2xl:col-span-8"
        >
          <h2 className="mb-5 text-sm font-bold uppercase tracking-wide text-muted">Quick Stats</h2>
          <div className="grid grid-cols-3 gap-3">
            {stats.map((stat) => (
              <div key={stat.label} className="rounded-xl border border-cyan/10 bg-cyan/5 p-3.5">
                <span className="block font-mono text-2xl font-bold text-fg">{stat.value}</span>
                <span className="mt-1 block text-[0.72rem] leading-snug text-muted">{stat.label}</span>
              </div>
            ))}
          </div>
        </motion.div>

        <motion.div
          variants={item}
          className="flex flex-col justify-between rounded-2xl border border-white/50 dark:border-white/10 bg-white/40 dark:bg-white/5 p-6 backdrop-blur-xl @2xl:col-span-4"
        >
          <h2 className="mb-4 text-sm font-bold uppercase tracking-wide text-muted">Primary Stack</h2>
          <div className="flex flex-wrap gap-2">
            {allSkills.slice(0, 7).map((skill) => (
              <span
                key={skill}
                className="rounded-full border border-line bg-white/60 dark:bg-white/8 px-3 py-1 font-mono text-[0.72rem] text-fg"
              >
                {skill}
              </span>
            ))}
          </div>
        </motion.div>

        {/* Featured project */}
        <motion.div
          variants={item}
          className="group relative overflow-hidden rounded-2xl border border-white/50 bg-ink @2xl:col-span-12"
        >
          <div className="absolute inset-0 opacity-70">
            <AntennaArray />
          </div>
          <div className="relative flex flex-col justify-between gap-6 p-7 sm:flex-row sm:items-end sm:p-9">
            <div className="max-w-lg">
              <span className="mb-3 inline-block rounded bg-white/10 px-2 py-1 font-mono text-[10px] uppercase tracking-widest text-cyan-glow backdrop-blur-md">
                Featured — {featured.tag}
              </span>
              <h3 className="text-xl font-bold text-white sm:text-2xl">{featured.title}</h3>
              <p className="mt-2 text-sm text-white/70">{featured.description}</p>
            </div>
            <button
              onClick={() => onNavigate("projects")}
              className="inline-flex shrink-0 items-center gap-2 rounded-full bg-cyan-glow px-5 py-2.5 text-sm font-semibold text-[#06171a] transition-transform hover:-translate-y-0.5"
            >
              Open case study
              <BsArrowUpRight />
            </button>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
