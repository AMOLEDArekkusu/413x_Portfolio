"use client";

import { motion } from "motion/react";
import { useContent } from "@/content/ContentProvider";
import { initials } from "@/lib/initials";
import { MobileStatusBar } from "@/components/shell/MobileStatusBar";
import { TABS, type TabId } from "@/components/shell/tabs";
import { iconMap } from "@/components/panels/ElsewherePanel";

/**
 * iOS-style home screen. Every section is its own "app" icon, so a visitor
 * reaches any section in one tap. The dock keeps contact links within thumb reach.
 */
export function MobileHome({
  onLaunch,
  onControlCenter,
}: {
  onLaunch: (tab: TabId) => void;
  onControlCenter: () => void;
}) {
  const { profile, socials } = useContent();
  const dock = socials.slice(0, 4);

  return (
    <div className="fixed inset-0 z-30 flex flex-col pt-[env(safe-area-inset-top)] md:hidden">
      <MobileStatusBar onControlCenter={onControlCenter} />

      <div className="flex flex-1 flex-col overflow-y-auto px-5 pb-4">
        {/* identity widget: who this is, before any tap */}
        <button
          onClick={() => onLaunch("dashboard")}
          className="mt-4 flex w-full items-center gap-4 rounded-xl border border-ink-line bg-ink p-4 text-left shadow-lg active:scale-[0.98] transition-transform"
        >
          <div className="relative flex h-14 w-14 shrink-0 items-center justify-center rounded-lg border border-cyan-glow/30 font-mono text-lg font-bold text-cyan-glow">
            {initials(profile.alias)}
            <span className="absolute -bottom-1 -right-1 h-3 w-3 rounded-full border-2 border-ink bg-cyan-glow" />
          </div>
          <div className="min-w-0">
            <p className="truncate font-mono text-[10px] uppercase tracking-[0.14em] text-amber-glow">
              {profile.eyebrow}
            </p>
            <p className="truncate font-display text-[1.7rem] leading-tight text-white">{profile.name}</p>
            <p className="line-clamp-2 text-[12px] leading-snug text-white/65">{profile.role}</p>
          </div>
        </button>

        {/* section apps */}
        <ul
          aria-label="Sections"
          className="mt-7 grid grid-cols-4 gap-x-3 gap-y-5"
        >
          {TABS.map((tab) => {
            const Icon = tab.icon;
            return (
              <li key={tab.id}>
                <motion.button
                  whileTap={{ scale: 0.88 }}
                  onClick={() => onLaunch(tab.id)}
                  className="flex w-full flex-col items-center gap-1.5"
                >
                  <span className="flex aspect-square w-full max-w-16 items-center justify-center rounded-[22%] border border-line bg-surface text-[24px] text-cyan shadow-sm">
                    <Icon />
                  </span>
                  <span className="w-full truncate text-center text-[11px] font-medium text-fg">
                    {tab.shortLabel ?? tab.label}
                  </span>
                </motion.button>
              </li>
            );
          })}
        </ul>
      </div>

      {/* dock: contact in one tap */}
      {dock.length > 0 && (
        <nav
          aria-label="Contact"
          className="mx-3 mb-[max(0.75rem,env(safe-area-inset-bottom))] flex justify-around rounded-2xl border border-line bg-surface/80 px-2 py-2.5 backdrop-blur"
        >
          {dock.map((s) => {
            const Icon = iconMap[s.icon];
            return (
              <a
                key={s.name}
                href={s.href}
                target={s.href.startsWith("mailto:") ? undefined : "_blank"}
                rel="noopener noreferrer"
                aria-label={s.name}
                className="flex h-14 w-14 items-center justify-center rounded-[22%] border border-ink-line bg-ink text-[22px] text-cyan-glow transition-transform active:scale-90"
              >
                {Icon ? <Icon /> : <span className="font-mono text-xs">{s.icon}</span>}
              </a>
            );
          })}
        </nav>
      )}
    </div>
  );
}
