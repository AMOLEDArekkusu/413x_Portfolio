"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { MenuBar } from "@/components/shell/MenuBar";
import { Dock } from "@/components/shell/Dock";
import { MobileHome } from "@/components/shell/MobileHome";
import { TitleBar } from "@/components/shell/TitleBar";
import { Sidebar } from "@/components/shell/Sidebar";
import { StatusBar } from "@/components/shell/StatusBar";
import { MobileHeader } from "@/components/shell/MobileHeader";
import { MobileNav } from "@/components/shell/MobileNav";
import { MobileControlCenter } from "@/components/shell/MobileControlCenter";
import { DesktopShortcuts } from "@/components/shell/DesktopShortcuts";
import { FinderWindow } from "@/components/shell/FinderWindow";
import { TABS, type TabId } from "@/components/shell/tabs";
import { DashboardPanel } from "@/components/panels/DashboardPanel";
import { ProjectsPanel } from "@/components/panels/ProjectsPanel";
import { SkillsPanel } from "@/components/panels/SkillsPanel";
import { AcademicPanel } from "@/components/panels/AcademicPanel";
import { ExperiencePanel } from "@/components/panels/ExperiencePanel";
import { ElsewherePanel } from "@/components/panels/ElsewherePanel";
import { AchievementsPanel } from "@/components/panels/AchievementsPanel";

export function PortfolioApp() {
  const [activeTab, setActiveTab] = useState<TabId>("dashboard");
  const [open, setOpen] = useState(false);
  const [maximized, setMaximized] = useState(false);
  const [ccOpen, setCcOpen] = useState(false);
  const [finderOpen, setFinderOpen] = useState(false);

  /* ── URL hash deep-linking ─────────────────────────────────────────
     #<tab> = app open on that section; no hash = home screen / desktop.
     Opening the app pushes ONE history entry; switching sections replaces
     it, so the browser/Android back button returns to home instead of
     stepping back through every tab visited. */
  const openApp = useCallback((tab: TabId) => {
    setActiveTab(tab);
    setOpen(true);
    setFinderOpen(false);
    const url = `#${tab}`;
    if (history.state?.portfolioApp) history.replaceState({ portfolioApp: true }, "", url);
    else history.pushState({ portfolioApp: true }, "", url);
  }, []);

  const selectTab = useCallback((tab: TabId) => {
    setActiveTab(tab);
    history.replaceState(history.state, "", `#${tab}`);
  }, []);

  const close = useCallback(() => {
    // We pushed the entry: pop it, so Back/Forward stay consistent (popstate closes the app).
    if (history.state?.portfolioApp) history.back();
    else {
      history.replaceState(null, "", location.pathname + location.search);
      setOpen(false);
    }
  }, []);

  useEffect(() => {
    const apply = () => {
      const id = decodeURIComponent(location.hash.slice(1));
      const tab = TABS.find((t) => t.id === id)?.id;
      if (tab) {
        setActiveTab(tab);
        setOpen(true);
      } else setOpen(false);
    };
    // Client-only: the server can't see the hash, so apply it after hydration.
    apply();
    window.addEventListener("popstate", apply);
    window.addEventListener("hashchange", apply);
    return () => {
      window.removeEventListener("popstate", apply);
      window.removeEventListener("hashchange", apply);
    };
  }, []);

  const launchTab = openApp;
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
      <FinderWindow open={finderOpen} onClose={() => setFinderOpen(false)} onOpenTab={launchTab} />
      <Dock open={open} onOpen={() => openApp(activeTab)} onLaunchTab={launchTab} />
      {!open && <MobileHome onLaunch={launchTab} onControlCenter={openControlCenter} />}

      <AnimatePresence>
        {open && (
          <motion.main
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
              <Sidebar activeTab={activeTab} onSelect={selectTab} />

              {/* mobile: bottom padding clears the fixed tab bar + home indicator */}
              <section
                ref={scrollRef}
                className="@container flex-1 overflow-y-auto overscroll-contain px-5 pb-[calc(6rem+env(safe-area-inset-bottom))] pt-6 sm:px-10 md:py-10"
              >
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeTab}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    {activeTab === "dashboard" && <DashboardPanel onNavigate={selectTab} />}
                    {activeTab === "projects" && <ProjectsPanel />}
                    {activeTab === "skills" && <SkillsPanel />}
                    {activeTab === "academic" && <AcademicPanel />}
                    {activeTab === "experience" && <ExperiencePanel />}
                    {activeTab === "achievements" && <AchievementsPanel />}
                    {activeTab === "elsewhere" && <ElsewherePanel />}
                  </motion.div>
                </AnimatePresence>
              </section>
            </div>

            <StatusBar />
          </motion.main>
        )}
      </AnimatePresence>

      {open && <MobileNav activeTab={activeTab} onSelect={selectTab} />}

      <MobileControlCenter open={ccOpen} onClose={closeControlCenter} />
    </div>
    </MotionConfig>
  );
}
