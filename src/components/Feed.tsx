"use client";

import { motion } from "motion/react";
import { Reveal } from "@/components/Reveal";
import { feedPosts } from "@/content/profile";

const platformColor: Record<string, string> = {
  Instagram: "text-accent-2",
  TikTok: "text-ink",
  YouTube: "text-accent",
};

export function Feed() {
  return (
    <section id="work" className="bg-paper-2 px-6 py-24 sm:px-10 sm:py-32">
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <div className="mb-14 border-b border-ink pb-6">
            <p className="mb-4 font-mono text-[11px] uppercase tracking-[0.25em] text-ink-soft">
              03 — Selected work
            </p>
            <h2 className="max-w-2xl font-display text-4xl leading-[1.08] sm:text-5xl">
              A few posts and projects worth a second look.
            </h2>
          </div>
        </Reveal>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {feedPosts.map((post, i) => (
            <Reveal key={post.id} delay={(i % 3) * 0.08}>
              <motion.article
                whileHover={{ y: -6, rotate: i % 2 === 0 ? -1 : 1 }}
                transition={{ type: "spring", stiffness: 300, damping: 20 }}
                className="group flex h-full flex-col justify-between rounded-2xl border-2 border-ink bg-paper p-6 shadow-[4px_4px_0_var(--ink)]"
              >
                <div>
                  <div className="mb-4 flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.15em]">
                    <span className={`font-bold ${platformColor[post.platform]}`}>
                      {post.platform}
                    </span>
                    <span className="text-ink-soft">{post.tag}</span>
                  </div>
                  <h3 className="font-display text-xl leading-snug sm:text-2xl">{post.title}</h3>
                  <p className="mt-3 font-mono text-sm leading-relaxed text-ink-soft">
                    {post.description}
                  </p>
                </div>
                <div className="mt-6 flex items-center justify-between border-t border-line pt-4 font-mono text-xs uppercase tracking-[0.15em]">
                  <span className="font-bold">{post.metric}</span>
                  <span className="text-ink-soft transition-transform group-hover:translate-x-1">
                    View ↗
                  </span>
                </div>
              </motion.article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
