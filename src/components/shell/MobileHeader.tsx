"use client";

import { useEffect, useState } from "react";
import { BsChevronLeft } from "react-icons/bs";
import { profile } from "@/content/profile";
import { initials } from "@/lib/initials";
import { TABS, type TabId } from "@/components/shell/tabs";

function greetingFor(hour: number) {
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

export function MobileHeader({
  activeTab,
  onClose,
}: {
  activeTab: TabId;
  onClose: () => void;
}) {
  const [greeting, setGreeting] = useState("Hi");

  useEffect(() => {
    // client-only: avoids server/client hydration mismatch on the greeting
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setGreeting(greetingFor(new Date().getHours()));
  }, []);

  const label = TABS.find((t) => t.id === activeTab)?.label ?? "";

  return (
    <header className="flex items-center justify-between border-b border-line/70 bg-white/30 px-5 pb-4 pt-6 md:hidden">
      <div className="flex items-center gap-3">
        <button
          onClick={onClose}
          aria-label="Back to home screen"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/50 text-fg active:scale-90"
        >
          <BsChevronLeft className="text-[15px]" />
        </button>
        <div>
          <span className="font-mono text-[11px] uppercase tracking-wider text-muted">
            {activeTab === "dashboard" ? greeting : label}
          </span>
          <h1 className="font-display text-2xl font-bold text-fg">
            {activeTab === "dashboard" ? profile.alias : label}
          </h1>
        </div>
      </div>
      <div className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-white bg-cyan/12 font-mono text-sm font-bold text-cyan shadow-md">
        {initials(profile.alias)}
      </div>
    </header>
  );
}
