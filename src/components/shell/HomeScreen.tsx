"use client";

import { useContent } from "@/content/ContentProvider";
import { initials } from "@/lib/initials";
import { fullName } from "@/lib/facts";
import { MobileStatusBar } from "@/components/shell/MobileStatusBar";
import { TabLink } from "@/components/shell/TabLink";
import { TABS } from "@/components/shell/tabs";
import { iconMap } from "@/components/panels/ElsewherePanel";

/**
 * What "/" shows. Phone: iOS-style home screen, one app icon per section, with
 * contact links in the dock. Desktop: only the identity card, as a widget on the
 * wallpaper. The card is shared (not duplicated per shell) so the page has one <h1>.
 */
export function HomeScreen({ onControlCenter }: { onControlCenter: () => void }) {
  const { profile, socials } = useContent();
  const dock = socials.slice(0, 4);

  return (
    <main className="fixed inset-0 z-30 flex flex-col pt-[env(safe-area-inset-top)] md:absolute md:inset-0 md:z-10 md:m-auto md:h-fit md:max-w-xl md:pt-0">
      <div className="md:hidden">
        <MobileStatusBar onControlCenter={onControlCenter} />
      </div>

      <div className="flex flex-1 flex-col overflow-y-auto px-5 pb-4 md:overflow-visible md:pb-0">
        {/* identity widget: who this is and what to do next, before any tap */}
        <section
          aria-label="Introduction"
          className="mt-4 shrink-0 rounded-xl border border-ink-line bg-ink p-4 shadow-lg md:mt-0 md:p-7"
        >
          <div className="flex items-center gap-4">
            <div
              aria-hidden
              className="relative flex h-14 w-14 shrink-0 items-center justify-center rounded-lg border border-cyan-glow/30 font-mono text-lg font-bold text-cyan-glow"
            >
              {initials(profile.alias)}
              <span className="absolute -bottom-1 -right-1 h-3 w-3 rounded-full border-2 border-ink bg-cyan-glow" />
            </div>
            <div className="min-w-0">
              <h1 className="font-display text-[1.7rem] leading-none text-white md:text-4xl">{fullName(profile)}</h1>
              <p className="mt-1 text-[12px] leading-snug text-white/75 md:text-sm">{profile.role}</p>
            </div>
          </div>
          <p className="mt-3 text-[12.5px] leading-relaxed text-white/80 md:mt-5 md:text-sm">{profile.lead}</p>
          <div className="mt-4 flex flex-wrap gap-2 whitespace-nowrap font-mono text-[12.5px] font-semibold md:gap-3 md:text-sm">
            <TabLink
              tab="projects"
              className="flex min-h-11 flex-auto items-center justify-center rounded-[3px] border border-cyan-glow bg-cyan-glow px-2 text-[#04140a]"
            >
              View projects
            </TabLink>
            <TabLink tab="elsewhere" className={secondary}>
              Contact me
            </TabLink>
          </div>
        </section>

        {/* section apps */}
        <nav aria-label="Sections" className="mt-7 md:hidden">
          <ul className="grid grid-cols-4 gap-x-3 gap-y-5">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              return (
                <li key={tab.id}>
                  <TabLink
                    tab={tab.id}
                    className="flex w-full flex-col items-center gap-1.5 transition-transform active:scale-90"
                  >
                    <span className="flex aspect-square w-full max-w-16 items-center justify-center rounded-[22%] border border-line bg-surface text-[24px] text-cyan shadow-sm">
                      <Icon />
                    </span>
                    <span className="w-full truncate text-center text-[11px] font-medium text-fg">
                      {tab.shortLabel ?? tab.label}
                    </span>
                  </TabLink>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>

      {/* dock: contact in one tap */}
      {dock.length > 0 && (
        <nav
          aria-label="Contact"
          className="mx-3 mb-[max(0.75rem,env(safe-area-inset-bottom))] flex justify-around rounded-2xl border border-line bg-surface/80 px-2 py-2.5 backdrop-blur md:hidden"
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
    </main>
  );
}

const secondary =
  "flex min-h-11 flex-auto items-center justify-center rounded-[3px] border border-white/25 px-2 text-white transition-colors hover:border-cyan-glow hover:text-cyan-glow";
