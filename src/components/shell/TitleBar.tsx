"use client";

import { BsArrowsAngleContract, BsArrowsAngleExpand, BsDash, BsX } from "react-icons/bs";
import { tabDef, type TabId } from "@/components/shell/tabs";

export function TitleBar({
  activeTab,
  maximized,
  onClose,
  onToggleMaximize,
}: {
  activeTab: TabId;
  maximized: boolean;
  onClose: () => void;
  onToggleMaximize: () => void;
}) {
  return (
    <header className="hidden h-14 shrink-0 items-center justify-between border-b border-line px-6 md:flex">
      <div className="flex w-40 items-center gap-1.5">
        <button
          onClick={onClose}
          aria-label="Close"
          className="flex h-5 w-5 items-center justify-center rounded-[3px] border border-line text-muted transition-colors hover:border-[#ff4d5e] hover:text-[#ff4d5e]"
        >
          <BsX className="text-[11px]" />
        </button>
        <button
          onClick={onClose}
          aria-label="Minimize"
          className="flex h-5 w-5 items-center justify-center rounded-[3px] border border-line text-muted transition-colors hover:border-amber hover:text-amber"
        >
          <BsDash className="text-[11px]" />
        </button>
        <button
          onClick={onToggleMaximize}
          aria-label={maximized ? "Restore" : "Maximize"}
          className="flex h-5 w-5 items-center justify-center rounded-[3px] border border-line text-muted transition-colors hover:border-cyan hover:text-cyan"
        >
          {maximized ? (
            <BsArrowsAngleContract className="text-[9px]" />
          ) : (
            <BsArrowsAngleExpand className="text-[9px]" />
          )}
        </button>
      </div>

      <div className="flex items-center gap-2 font-mono text-[0.78rem] tracking-wide text-muted">
        <span className="text-cyan">413x</span>
        <span className="opacity-40">/</span>
        <span className="text-fg">{tabDef(activeTab).label}</span>
      </div>

      <div className="flex w-40 items-center justify-end gap-2">
        <span className="relative flex h-1.5 w-1.5">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-cyan-glow opacity-75" />
          <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-cyan" />
        </span>
      </div>
    </header>
  );
}
