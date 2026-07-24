"use client";

import { BsEnvelope, BsGeoAlt, BsPersonWorkspace } from "react-icons/bs";
import { profile, skillGroups } from "@/content/profile";
import { TABS, type TabId } from "@/components/shell/tabs";

const tagColors = ["bg-cyan", "bg-violet", "bg-amber"];

export function Sidebar({
  activeTab,
  onSelect,
}: {
  activeTab: TabId;
  onSelect: (tab: TabId) => void;
}) {
  return (
    <aside className="hidden w-64 shrink-0 flex-col gap-6 border-r border-line/70 bg-white/25 dark:bg-white/3 p-4 md:flex">
      <section>
        <h3 className="mb-2 px-2 font-mono text-[10.5px] font-bold uppercase tracking-widest text-muted/70">
          Favorites
        </h3>
        <ul className="space-y-0.5">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = tab.id === activeTab;
            return (
              <li key={tab.id}>
                <button
                  onClick={() => onSelect(tab.id)}
                  className={`flex w-full items-center gap-3 rounded-lg px-3 py-1.5 text-left transition-colors ${
                    active
                      ? "bg-cyan/12 text-cyan"
                      : "text-muted hover:bg-white/50 dark:hover:bg-white/8 hover:text-fg"
                  }`}
                >
                  <Icon className="text-[16px]" />
                  <span className="text-sm font-medium">{tab.label}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      <section>
        <h3 className="mb-2 px-2 font-mono text-[10.5px] font-bold uppercase tracking-widest text-muted/70">
          Tags
        </h3>
        <ul className="space-y-1.5 px-2">
          {skillGroups.map((group, i) => (
            <li key={group.category}>
              <button
                onClick={() => onSelect("skills")}
                className="flex items-center gap-2 text-sm text-muted transition-colors hover:text-fg"
              >
                <span className={`h-2.5 w-2.5 rounded-full ${tagColors[i % tagColors.length]}`} />
                {group.category}
              </button>
            </li>
          ))}
        </ul>
      </section>

      <div className="mt-auto rounded-xl border border-white/50 dark:border-white/10 bg-white/30 dark:bg-white/5 p-4">
        <p className="mb-2.5 text-xs font-bold text-fg">Contact</p>
        <div className="space-y-2">
          <a
            href={`mailto:${profile.email}`}
            className="flex items-center gap-2 text-xs text-muted transition-colors hover:text-cyan"
          >
            <BsEnvelope className="shrink-0 text-[14px]" />
            <span className="truncate">{profile.email}</span>
          </a>
          <div className="flex items-center gap-2 text-xs text-muted">
            <BsGeoAlt className="shrink-0 text-[14px]" />
            Kampar, Malaysia
          </div>
          <div className="flex items-center gap-2 text-xs text-muted">
            <BsPersonWorkspace className="shrink-0 text-[14px]" />
            {profile.role}
          </div>
        </div>
      </div>
    </aside>
  );
}
