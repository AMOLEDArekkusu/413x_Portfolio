"use client";

import { BsEnvelope, BsGeoAlt, BsPersonWorkspace } from "react-icons/bs";
import { useContent } from "@/content/ContentProvider";
import { TabLink } from "@/components/shell/TabLink";
import { TABS, type TabId } from "@/components/shell/tabs";

const tagColors = ["bg-cyan", "bg-violet", "bg-amber"];

export function Sidebar({ activeTab }: { activeTab: TabId }) {
  const { profile, skillGroups } = useContent();
  return (
    <aside className="hidden w-64 shrink-0 flex-col gap-6 border-r border-line bg-surface p-4 md:flex">
      <nav aria-label="Sections">
        <p className="mb-2 px-2 font-mono text-[10.5px] font-bold uppercase tracking-widest text-muted">
          Favorites
        </p>
        <ul className="space-y-0.5">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = tab.id === activeTab;
            return (
              <li key={tab.id}>
                <TabLink
                  tab={tab.id}
                  aria-current={active ? "page" : undefined}
                  className={`flex w-full items-center gap-2.5 rounded-[3px] border px-3 py-1.5 text-left transition-colors ${
                    active
                      ? "border-cyan/30 bg-cyan/8 text-cyan"
                      : "border-transparent text-muted hover:border-line hover:bg-surface-2 hover:text-fg"
                  }`}
                >
                  <span className={`w-3 font-mono text-[13px] ${active ? "text-cyan" : "text-transparent"}`}>
                    &gt;
                  </span>
                  <Icon className="text-[16px]" />
                  <span className="text-sm font-medium">{tab.label}</span>
                </TabLink>
              </li>
            );
          })}
        </ul>
      </nav>

      <div>
        <p className="mb-2 px-2 font-mono text-[10.5px] font-bold uppercase tracking-widest text-muted">
          Tags
        </p>
        <ul className="space-y-1.5 px-2">
          {skillGroups.map((group, i) => (
            <li key={group.category}>
              <TabLink
                tab="skills"
                className="flex items-center gap-2 text-sm text-muted transition-colors hover:text-fg"
              >
                <span className={`h-2 w-2 rounded-[1px] ${tagColors[i % tagColors.length]}`} />
                {group.category}
              </TabLink>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-auto rounded-md border border-line bg-surface-2 p-4">
        <p className="mb-2.5 font-mono text-xs font-bold uppercase tracking-wide text-fg">
          &gt; contact
        </p>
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
