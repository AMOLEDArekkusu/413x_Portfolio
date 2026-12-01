"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  BsAirplane,
  BsAppIndicator,
  BsArrowLeftShort,
  BsArrowRightShort,
  BsClockHistory,
  BsDisplay,
  BsDownload,
  BsFileEarmarkTextFill,
  BsFolderFill,
  BsGrid3X3GapFill,
  BsListUl,
  BsPersonVcardFill,
  BsSearch,
} from "react-icons/bs";
import { RiDvdFill } from "react-icons/ri";
import { useContent } from "@/content/ContentProvider";
import type { TabId } from "@/components/shell/tabs";

type FinderItem = {
  id: string;
  name: string;
  kind: "folder" | "file" | "contact";
  tab?: TabId;
  href?: string;
};

function buildItems(email: string): FinderItem[] {
  return [
    { id: "about", name: "About.txt", kind: "file", tab: "dashboard" },
    { id: "projects", name: "Projects", kind: "folder", tab: "projects" },
    { id: "skills", name: "Skills.txt", kind: "file", tab: "skills" },
    { id: "academic", name: "Academic.txt", kind: "file", tab: "academic" },
    { id: "experience", name: "Experience.txt", kind: "file", tab: "experience" },
    { id: "achievements", name: "Achievements", kind: "folder", tab: "achievements" },
    { id: "elsewhere", name: "Elsewhere.txt", kind: "file", tab: "elsewhere" },
    { id: "contact", name: "Contact.vcf", kind: "contact", href: `mailto:${email}` },
  ];
}

const favorites = [
  { label: "AirDrop", icon: BsAirplane },
  { label: "Recents", icon: BsClockHistory },
  { label: "Applications", icon: BsAppIndicator },
  { label: "Desktop", icon: BsDisplay },
  { label: "Downloads", icon: BsDownload },
];

function ItemIcon({ kind }: { kind: FinderItem["kind"] }) {
  if (kind === "folder") return <BsFolderFill className="text-cyan" />;
  if (kind === "contact") return <BsPersonVcardFill className="text-violet" />;
  return <BsFileEarmarkTextFill className="text-amber" />;
}

export function FinderWindow({
  open,
  onClose,
  onOpenTab,
}: {
  open: boolean;
  onClose: () => void;
  onOpenTab: (tab: TabId) => void;
}) {
  const { profile } = useContent();
  const items = buildItems(profile.email);
  const [selected, setSelected] = useState<string | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function handleClick(e: MouseEvent) {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) onClose();
    }
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("mousedown", handleClick);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleClick);
      document.removeEventListener("keydown", handleKey);
    };
  }, [open, onClose]);

  function openItem(item: FinderItem) {
    if (item.href) {
      window.location.assign(item.href);
      return;
    }
    if (item.tab) onOpenTab(item.tab);
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          ref={panelRef}
          initial={{ opacity: 0, scale: 0.94, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 12 }}
          transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
          className="fixed left-1/2 top-1/2 z-[45] hidden w-[600px] max-w-[92vw] -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-lg border border-line bg-surface md:flex"
          style={{ boxShadow: "0 0 0 1px var(--line), 0 30px 60px -15px rgba(0,0,0,0.55)" }}
        >
          {/* Title bar */}
          <div className="flex h-10 shrink-0 items-center justify-between border-b border-line px-4">
            <div className="flex items-center gap-1.5">
              <button
                onClick={onClose}
                aria-label="Close"
                className="h-3 w-3 rounded-full border border-[#e0443e]/60 bg-[#ff5f57] transition-opacity hover:opacity-80"
              />
              <span className="h-3 w-3 rounded-full border border-[#dea123]/60 bg-[#ffbd2e]" />
              <span className="h-3 w-3 rounded-full border border-[#1aab29]/60 bg-[#28c840]" />
            </div>
            <span className="flex items-center gap-1.5 font-mono text-[12px] font-semibold text-fg">
              <RiDvdFill className="text-cyan" />
              OS.iso
            </span>
            <div className="flex items-center gap-2.5 text-muted">
              <BsGrid3X3GapFill className="text-[13px] text-cyan" />
              <BsListUl className="text-[13px] opacity-40" />
            </div>
          </div>

          {/* Toolbar */}
          <div className="flex h-9 shrink-0 items-center gap-3 border-b border-line px-4">
            <div className="flex items-center text-muted/40">
              <BsArrowLeftShort className="text-[18px]" />
              <BsArrowRightShort className="text-[18px]" />
            </div>
            <span className="font-mono text-[11px] text-muted">
              Macintosh HD <span className="opacity-40">/</span> Volumes{" "}
              <span className="opacity-40">/</span> <span className="text-fg">OS.iso</span>
            </span>
            <div className="ml-auto flex items-center gap-1.5 rounded-[3px] border border-line bg-surface-2 px-2 py-1 text-muted">
              <BsSearch className="text-[10px]" />
              <span className="font-mono text-[10px]">Search</span>
            </div>
          </div>

          {/* Body */}
          <div className="flex h-72">
            {/* Sidebar */}
            <div className="w-36 shrink-0 border-r border-line bg-surface-2 p-3">
              <p className="mb-1.5 px-1 font-mono text-[10px] font-bold uppercase tracking-widest text-muted/70">
                Favorites
              </p>
              <ul className="mb-4 space-y-0.5">
                {favorites.map((f) => (
                  <li
                    key={f.label}
                    className="flex items-center gap-2 rounded-[3px] px-1.5 py-1 text-[12px] text-muted/70"
                  >
                    <f.icon className="text-[12px]" />
                    {f.label}
                  </li>
                ))}
              </ul>
              <p className="mb-1.5 px-1 font-mono text-[10px] font-bold uppercase tracking-widest text-muted/70">
                Locations
              </p>
              <div className="flex items-center gap-2 rounded-[3px] border border-cyan/30 bg-cyan/10 px-1.5 py-1 text-[12px] font-medium text-cyan">
                <RiDvdFill className="text-[12px]" />
                OS.iso
              </div>
            </div>

            {/* Files grid */}
            <div className="flex-1 overflow-y-auto p-4">
              <div className="grid grid-cols-3 gap-3">
                {items.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setSelected(item.id)}
                    onDoubleClick={() => openItem(item)}
                    className={`flex flex-col items-center gap-1.5 rounded-[4px] px-2 py-2.5 outline-none transition-colors ${
                      selected === item.id ? "bg-cyan/15" : "hover:bg-surface-2"
                    }`}
                  >
                    <span className="text-[28px]">
                      <ItemIcon kind={item.kind} />
                    </span>
                    <span
                      className={`max-w-full truncate rounded-sm px-1 font-mono text-[11px] ${
                        selected === item.id ? "bg-cyan/25 text-cyan" : "text-fg"
                      }`}
                    >
                      {item.name}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Status bar */}
          <div className="flex h-7 shrink-0 items-center justify-between border-t border-line px-4 font-mono text-[10.5px] text-muted">
            <span>{items.length} items</span>
            <span>412 MB available</span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
