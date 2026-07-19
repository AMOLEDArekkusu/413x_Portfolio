"use client";

import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { AntennaArray } from "@/components/AntennaArray";
import { profile, stats } from "@/content/profile";

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.09, delayChildren: 0.1 } },
};

const item = {
  hidden: { opacity: 0, y: 24 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] as const },
  },
};

export function Hero() {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const timeStr = now
    ? now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })
    : "--:--:--";

  const dateStr = now
    ? now.toLocaleDateString([], { weekday: "short", day: "numeric", month: "short", year: "numeric" })
    : "--- -- --- ----";

  return (
    <header
      id="top"
      className="relative overflow-hidden border-b border-line px-5 pt-[110px] pb-[60px] sm:px-7 sm:pt-[150px] sm:pb-[90px]"
    >
      <AntennaArray />

      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="relative z-10 mx-auto max-w-5xl"
      >
        <div className="max-w-2xl">
          <motion.p variants={item} className="mb-[18px] font-mono text-[0.78rem] uppercase tracking-[0.12em] text-amber">
            {profile.eyebrow}
          </motion.p>

          <motion.h1
            variants={item}
            className="mb-5 font-display text-[clamp(2.3rem,5vw,3.6rem)] font-semibold leading-[1.08] tracking-tight"
          >
            {profile.name} {profile.headline} <span className="text-cyan">{profile.headlineAccent}</span>{" "}
            {profile.headlineTail}
          </motion.h1>

          <motion.p variants={item} className="mb-[34px] max-w-[520px] text-[1.08rem] text-muted">
            {profile.lead}
          </motion.p>

          <motion.div variants={item} className="flex flex-wrap gap-3.5">
            <a
              href="#projects"
              className="inline-flex items-center gap-2 rounded-[10px] bg-cyan px-5 py-3 text-[0.92rem] font-medium text-[#06171a] transition-transform hover:-translate-y-px hover:bg-[#5fe0d3]"
            >
              See the work
            </a>
            <a
              href="#social"
              className="inline-flex items-center gap-2 rounded-[10px] border border-line px-5 py-3 text-[0.92rem] font-medium transition-colors hover:border-cyan hover:text-cyan"
            >
              Find me elsewhere
            </a>
          </motion.div>
        </div>

        <motion.div variants={item} className="mt-10 flex flex-wrap gap-7 sm:mt-14 sm:gap-9">
          {stats.map((stat) => (
            <div key={stat.label}>
              <div className="font-mono text-2xl text-cyan">{stat.value}</div>
              <div className="mt-1 text-[0.78rem] text-muted">{stat.label}</div>
            </div>
          ))}

          {/* Live clock */}
          <div className="border-l border-line pl-7">
            <div className="font-mono text-2xl tabular-nums text-cyan">{timeStr}</div>
            <div className="mt-1 text-[0.78rem] text-muted">{dateStr}</div>
          </div>
        </motion.div>
      </motion.div>
    </header>
  );
}
