"use client";

import { TABS, type TabId } from "@/components/shell/tabs";

export function MobileNav({
  activeTab,
  onSelect,
}: {
  activeTab: TabId;
  onSelect: (tab: TabId) => void;
}) {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-50 grid grid-cols-5 gap-1 border-t border-white/40 bg-white/70 px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2 backdrop-blur-xl md:hidden">
      {TABS.map((tab) => {
        const Icon = tab.icon;
        const active = tab.id === activeTab;
        return (
          <button
            key={tab.id}
            onClick={() => onSelect(tab.id)}
            className={`flex flex-col items-center justify-center gap-0.5 rounded-2xl py-1.5 transition-all active:scale-90 ${
              active ? "bg-cyan/12 text-cyan" : "text-muted"
            }`}
          >
            <Icon className="text-[18px]" />
            <span className="font-mono text-[9.5px]">{tab.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
