"use client";

import { motion } from "motion/react";
import { BsArrowUpRight } from "react-icons/bs";
import { AntennaArray } from "@/components/AntennaArray";
import { useContent } from "@/content/ContentProvider";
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


export function DashboardPanel({ onNavigate }: { onNavigate: (tab: TabId) => void }) {
  const { profile, stats, projects, skillGroups } = useContent();
  const allSkills = Array.from(new Set(skillGroups.flatMap((g) => g.items)));
  const featured = projects[0];

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="mx-auto max-w-4xl">
      {/* Hero */}
      <motion.div variants={item} className="mb-10 flex items-center gap-6 sm:gap-8">
        <div className="relative hidden h-20 w-20 shrink-0 sm:block sm:h-24 sm:w-24">
          <div className="flex h-full w-full items-center justify-center rounded-md border border-cyan/30 bg-ink font-mono text-xl font-bold text-cyan-glow shadow-lg sm:text-2xl">
            {initials(profile.alias)}
          </div>
          <span className="absolute -bottom-1 -right-1 flex h-3.5 w-3.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-cyan-glow opacity-75" />
            <span className="relative inline-flex h-3.5 w-3.5 rounded-full border-2 border-surface bg-cyan" />
          </span>
        </div>
        <div>
          <p className="mb-1 font-mono text-[0.72rem] uppercase tracking-[0.12em] text-amber">
            {profile.eyebrow}
          </p>
          <h1 className="font-display text-[2.1rem] font-bold leading-tight tracking-wide text-fg sm:text-[2.6rem]">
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
          className="inline-flex items-center gap-2 rounded-[3px] border border-cyan bg-cyan px-5 py-2.5 font-mono text-sm font-semibold text-ink shadow-sm transition-transform hover:-translate-y-0.5"
        >
          $ see-the-work
        </button>
        <button
          onClick={() => onNavigate("elsewhere")}
          className="inline-flex items-center gap-2 rounded-[3px] border border-line bg-surface px-5 py-2.5 font-mono text-sm font-semibold text-fg transition-colors hover:border-cyan hover:text-cyan"
        >
          $ find-me-elsewhere
        </button>
      </motion.div>

      {/* Bento grid */}
      <div className="grid grid-cols-1 gap-5 @2xl:grid-cols-12">
        <motion.div
          variants={item}
          className="rounded-md border border-line bg-surface p-6 @2xl:col-span-8"
        >
          <h2 className="mb-5 font-mono text-sm font-bold uppercase tracking-wide text-muted">
            &gt; quick_stats
          </h2>
          <div className="grid grid-cols-3 gap-3">
            {stats.map((stat) => (
              <div key={stat.label} className="rounded-[3px] border border-cyan/15 bg-cyan/5 p-3.5">
                <span className="block font-mono text-2xl font-bold text-fg">{stat.value}</span>
                <span className="mt-1 block text-[0.72rem] leading-snug text-muted">{stat.label}</span>
              </div>
            ))}
          </div>
        </motion.div>

        <motion.div
          variants={item}
          className="flex flex-col justify-between rounded-md border border-line bg-surface p-6 @2xl:col-span-4"
        >
          <h2 className="mb-4 font-mono text-sm font-bold uppercase tracking-wide text-muted">
            &gt; primary_stack
          </h2>
          <div className="flex flex-wrap gap-x-3 gap-y-1.5">
            {allSkills.slice(0, 7).map((skill) => (
              <span key={skill} className="font-mono text-[0.74rem] text-cyan before:content-['['] before:text-line after:content-[']'] after:text-line">
                {skill}
              </span>
            ))}
          </div>
        </motion.div>

        {/* Featured project */}
        {featured && (
        <motion.div
          variants={item}
          className="group relative overflow-hidden rounded-md border border-line bg-ink @2xl:col-span-12"
        >
          <div className="absolute inset-0 opacity-70">
            <AntennaArray />
          </div>
          <div className="relative flex flex-col justify-between gap-6 p-7 sm:flex-row sm:items-end sm:p-9">
            <div className="max-w-lg">
              <span className="mb-3 inline-block border border-cyan-glow/30 px-2 py-1 font-mono text-[10px] uppercase tracking-widest text-cyan-glow">
                Featured — {featured.tag}
              </span>
              <h3 className="font-display text-2xl font-bold tracking-wide text-white sm:text-3xl">
                {featured.title}
              </h3>
              <p className="mt-2 text-sm text-white/70">{featured.description}</p>
            </div>
            <button
              onClick={() => onNavigate("projects")}
              className="inline-flex shrink-0 items-center gap-2 rounded-[3px] border border-cyan-glow bg-cyan-glow px-5 py-2.5 font-mono text-sm font-semibold text-[#04140a] transition-transform hover:-translate-y-0.5"
            >
              open-case-study
              <BsArrowUpRight />
            </button>
          </div>
        </motion.div>
        )}
      </div>
    </motion.div>
  );
}
