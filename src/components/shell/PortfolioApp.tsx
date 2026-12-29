"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { MenuBar } from "@/components/shell/MenuBar";
import { Dock } from "@/components/shell/Dock";
import { HomeScreen } from "@/components/shell/HomeScreen";
import { TitleBar } from "@/components/shell/TitleBar";
import { Sidebar } from "@/components/shell/Sidebar";
import { StatusBar } from "@/components/shell/StatusBar";
import { MobileHeader } from "@/components/shell/MobileHeader";
import { MobileNav } from "@/components/shell/MobileNav";
import { MobileControlCenter } from "@/components/shell/MobileControlCenter";
import { DesktopShortcuts } from "@/components/shell/DesktopShortcuts";
import { FinderWindow } from "@/components/shell/FinderWindow";
import type { TabId } from "@/components/shell/tabs";
import { TAB_IDS, TAB_PATHS, tabFromPath } from "@/lib/routes";
import { DashboardPanel } from "@/components/panels/DashboardPanel";
import { ProjectsPanel } from "@/components/panels/ProjectsPanel";
import { SkillsPanel } from "@/components/panels/SkillsPanel";
import { AcademicPanel } from "@/components/panels/AcademicPanel";
import { ExperiencePanel } from "@/components/panels/ExperiencePanel";
import { ElsewherePanel } from "@/components/panels/ElsewherePanel";
import { AchievementsPanel } from "@/components/panels/AchievementsPanel";

export function PortfolioApp() {
  const router = useRouter();
  const pathname = usePathname();
  /* The URL decides what is open: "/" = desktop / home screen, "/projects" etc. =
     app open on that section. It is known on the server too, so every section
     is in the prerendered HTML. History rules live in TabLink. */
  const tab = tabFromPath(pathname);
  const open = tab !== null;
  // Remembered while closed, so the Dock reopens the last section.
  const [lastTab, setLastTab] = useState<TabId>(tab ?? "dashboard");
  if (tab && tab !== lastTab) setLastTab(tab);
  const activeTab = tab ?? lastTab;

  const [maximized, setMaximized] = useState(false);
  const [ccOpen, setCcOpen] = useState(false);
  const [finderOpen, setFinderOpen] = useState(false);

  // True once the home screen has been shown, i.e. it is the previous history entry.
  const homeBehind = useRef(false);
  useEffect(() => {
    if (pathname !== "/") return;
    homeBehind.current = true;
    // Links shared before sections had their own URLs looked like "/#projects".
    const redirectLegacy = () => {
      const legacy = TAB_IDS.find((id) => id === location.hash.slice(1));
      if (legacy) router.replace(TAB_PATHS[legacy]);
    };
    redirectLegacy();
    window.addEventListener("hashchange", redirectLegacy);
    return () => window.removeEventListener("hashchange", redirectLegacy);
  }, [pathname, router]);

  const openFromFinder = useCallback(
    (next: TabId) => {
      setFinderOpen(false);
      if (open) router.replace(TAB_PATHS[next], { scroll: false });
      else router.push(TAB_PATHS[next], { scroll: false });
    },
    [open, router],
  );

  const close = useCallback(() => {
    if (homeBehind.current) router.back();
    else router.replace("/");
  }, [router]);

  const openControlCenter = useCallback(() => setCcOpen(true), []);
  const closeControlCenter = useCallback(() => setCcOpen(false), []);

  // A new section starts at its top, not wherever the previous one was scrolled to.
  const scrollRef = useRef<HTMLElement>(null);
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 });
  }, [activeTab]);

  return (
    <MotionConfig reducedMotion="user">
    {/* Desktop: top padding clears the menu bar (1.75rem) and bottom padding
        reserves the Dock's lane (~5.5rem incl. its tooltips' clearance), so the
        window can never slide under the Dock — even when maximized (macOS "zoom"). */}
    <div
      className={`wallpaper relative min-h-[100dvh] w-full md:flex md:items-center md:justify-center ${
        maximized ? "md:pt-7 md:pb-24" : "md:px-8 md:pt-12 md:pb-28"
      }`}
    >
      <MenuBar appOpen={open} />
      <DesktopShortcuts onOpenIso={() => setFinderOpen(true)} />
      <FinderWindow open={finderOpen} onClose={() => setFinderOpen(false)} onOpenTab={openFromFinder} />
      <Dock open={open} activeTab={activeTab} />
      {!open && <HomeScreen onControlCenter={openControlCenter} />}

      {/* initial={false}: a section opened by URL is visible at once, even before JS loads */}
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ opacity: 0, scaleY: 0.04, scaleX: 0.9, y: 140 }}
            animate={{ opacity: 1, scaleY: 1, scaleX: 1, y: 0 }}
            exit={{ opacity: 0, scaleY: 0.04, scaleX: 0.9, y: 140 }}
            transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
            style={{ transformOrigin: "bottom center" }}
            className={`relative z-40 flex h-[100dvh] w-full flex-col overflow-hidden bg-surface ${
              maximized
                ? "md:h-[calc(100dvh-1.75rem-6rem)] md:max-w-full md:rounded-none md:border-0"
                : "md:h-[min(820px,calc(100dvh-10rem))] md:max-w-[1200px] md:rounded-lg md:border md:border-line md:window-shadow"
            }`}
          >
            <TitleBar
              activeTab={activeTab}
              maximized={maximized}
              onClose={close}
              onToggleMaximize={() => setMaximized((m) => !m)}
            />
            <MobileHeader activeTab={activeTab} onClose={close} />

            <div className="flex flex-1 overflow-hidden">
              <Sidebar activeTab={activeTab} />

              {/* mobile: bottom padding clears the fixed tab bar + home indicator */}
              <main
                ref={scrollRef}
                className="@container flex-1 overflow-y-auto overscroll-contain px-5 pb-[calc(6rem+env(safe-area-inset-bottom))] pt-6 sm:px-10 md:py-10"
              >
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={activeTab}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    {activeTab === "dashboard" && <DashboardPanel />}
                    {activeTab === "projects" && <ProjectsPanel />}
                    {activeTab === "skills" && <SkillsPanel />}
                    {activeTab === "academic" && <AcademicPanel />}
                    {activeTab === "experience" && <ExperiencePanel />}
                    {activeTab === "achievements" && <AchievementsPanel />}
                    {activeTab === "elsewhere" && <ElsewherePanel />}
                  </motion.div>
                </AnimatePresence>
              </main>
            </div>

            <StatusBar />
          </motion.div>
        )}
      </AnimatePresence>

      {open && <MobileNav activeTab={activeTab} />}

      <MobileControlCenter open={ccOpen} onClose={closeControlCenter} />
    </div>
    </MotionConfig>
  );
}
