"use client";

import { useCallback, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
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
import type { TabId } from "@/components/shell/tabs";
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

  const close = () => setOpen(false);
  const launchTab = (tab: TabId) => {
    setActiveTab(tab);
    setOpen(true);
    setFinderOpen(false);
  };
  const openControlCenter = useCallback(() => setCcOpen(true), []);
  const closeControlCenter = useCallback(() => setCcOpen(false), []);

  return (
    <div className="wallpaper relative min-h-[100dvh] w-full md:flex md:items-center md:justify-center md:p-8">
      <MenuBar appOpen={open} />
      <DesktopShortcuts onOpenIso={() => setFinderOpen(true)} />
      <FinderWindow open={finderOpen} onClose={() => setFinderOpen(false)} onOpenTab={launchTab} />
      <Dock open={open} onOpen={() => setOpen(true)} onLaunchTab={launchTab} />
      {!open && <MobileHome onOpen={() => setOpen(true)} onControlCenter={openControlCenter} />}

      <AnimatePresence>
        {open && (
          <motion.main
            initial={{ opacity: 0, scaleY: 0.04, scaleX: 0.9, y: 140 }}
            animate={{ opacity: 1, scaleY: 1, scaleX: 1, y: 0 }}
            exit={{ opacity: 0, scaleY: 0.04, scaleX: 0.9, y: 140 }}
            transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
            style={{ transformOrigin: "bottom center" }}
            className={`relative z-40 flex h-[100dvh] w-full flex-col overflow-hidden bg-surface md:mt-7 ${
              maximized
                ? "md:h-[calc(100dvh-1.75rem)] md:max-w-full md:rounded-none md:border-0"
                : "md:h-[min(820px,calc(100dvh-11rem))] md:max-w-[1200px] md:rounded-lg md:border md:border-line md:window-shadow"
            }`}
          >
            <TitleBar
              activeTab={activeTab}
              maximized={maximized}
              onClose={close}
              onToggleMaximize={() => setMaximized((m) => !m)}
            />
            <MobileHeader activeTab={activeTab} onClose={close} onControlCenter={openControlCenter} />

            <div className="flex flex-1 overflow-hidden">
              <Sidebar activeTab={activeTab} onSelect={setActiveTab} />

              <section className="@container flex-1 overflow-y-auto px-5 py-8 pb-10 sm:px-10 sm:py-10">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeTab}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    {activeTab === "dashboard" && <DashboardPanel onNavigate={setActiveTab} />}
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

      {open && <MobileNav activeTab={activeTab} onSelect={setActiveTab} />}

      <MobileControlCenter open={ccOpen} onClose={closeControlCenter} />
    </div>
  );
}
