"use client";

import { useEffect, useState } from "react";
import { BsChevronLeft } from "react-icons/bs";
import { useContent } from "@/content/ContentProvider";
import { initials } from "@/lib/initials";
import { TABS, type TabId } from "@/components/shell/tabs";
import { MobileStatusBar } from "@/components/shell/MobileStatusBar";

/* ── greeting helper ────────────────────────────────────────────────── */
function greetingFor(hour: number) {
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

/* ── Main MobileHeader ──────────────────────────────────────────────── */
export function MobileHeader({
  activeTab,
  onClose,
  onControlCenter,
}: {
  activeTab: TabId;
  onClose: () => void;
  onControlCenter: () => void;
}) {
  const { profile } = useContent();
  const [greeting, setGreeting] = useState("Hi");

  useEffect(() => {
    // client-only: avoids server/client hydration mismatch on the greeting
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setGreeting(greetingFor(new Date().getHours()));
  }, []);

  const label = TABS.find((t) => t.id === activeTab)?.label ?? "";

  return (
    <header className="border-b border-line bg-surface md:hidden">
      {/* ── iOS-style status bar — swipe down on icons to open CC ── */}
      <MobileStatusBar onControlCenter={onControlCenter} />

      {/* ── App nav row ── */}
      <div className="flex items-center justify-between px-5 pb-4 pt-2">
        <div className="flex items-center gap-3">
          <button
            onClick={onClose}
            aria-label="Back to home screen"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-line bg-surface-2 text-fg active:scale-90"
          >
            <BsChevronLeft className="text-[15px]" />
          </button>
          <div>
            <span className="font-mono text-[11px] uppercase tracking-wider text-muted">
              {activeTab === "dashboard" ? greeting : label}
            </span>
            <h1 className="font-display text-3xl font-bold leading-none tracking-wide text-fg">
              {activeTab === "dashboard" ? profile.alias : label}
            </h1>
          </div>
        </div>
        <div className="flex h-11 w-11 items-center justify-center rounded-md border border-cyan/30 bg-ink font-mono text-sm font-bold text-cyan-glow shadow-md">
          {initials(profile.alias)}
        </div>
      </div>
    </header>
  );
}
