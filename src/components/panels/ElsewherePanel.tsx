"use client";

import { motion } from "motion/react";
import {
  BsDiscord,
  BsEnvelope,
  BsGithub,
  BsGlobe,
  BsInstagram,
  BsLinkedin,
  BsTwitterX,
  BsYoutube,
} from "react-icons/bs";
import { IconType } from "react-icons";
import { useContent } from "@/content/ContentProvider";

export const iconMap: Record<string, IconType> = {
  "[gh]": BsGithub,
  "[in]": BsLinkedin,
  "[ig]": BsInstagram,
  "[@]": BsEnvelope,
  "[x]": BsTwitterX,
  "[yt]": BsYoutube,
  "[dc]": BsDiscord,
  "[web]": BsGlobe,
};

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07 } },
};

const item = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] as const } },
};

export function ElsewherePanel() {
  const { socials } = useContent();

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="mx-auto max-w-4xl">
      <div className="mb-8">
        <p className="mb-1.5 font-mono text-[0.72rem] uppercase tracking-[0.12em] text-amber">
          04 — Contact
        </p>
        <h1 className="font-display text-3xl font-bold tracking-wide text-fg">
          Contact me, or find me on the network.
        </h1>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {socials.map((social) => {
          const Icon = iconMap[social.icon];
          return (
            <motion.a
              key={social.name}
              variants={item}
              href={social.href}
              target={social.href.startsWith("mailto:") ? undefined : "_blank"}
              rel="noopener noreferrer"
              className="group flex flex-col gap-3 rounded-md border border-line bg-surface p-5 transition-all hover:-translate-y-1 hover:border-cyan/40"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-md border border-cyan/25 bg-cyan/8 text-lg text-cyan">
                {Icon ? <Icon /> : social.icon}
              </div>
              <div className="text-sm font-bold text-fg">{social.name}</div>
              <div className="break-all font-mono text-[0.72rem] text-muted">{social.handle}</div>
            </motion.a>
          );
        })}
      </div>
    </motion.div>
  );
}
