"use client";

import { BsArrowsAngleContract, BsArrowsAngleExpand, BsDash, BsX } from "react-icons/bs";
import type { TabId } from "@/components/shell/tabs";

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
    <header className="hidden h-14 shrink-0 items-center justify-between border-b border-line/70 px-6 md:flex">
      <div className="group flex w-40 items-center gap-2">
        <button
          onClick={onClose}
          aria-label="Close"
          className="flex h-3 w-3 items-center justify-center rounded-full border border-black/10 bg-[#FF5F56]"
        >
          <BsX className="text-[8px] text-[#4d0000] opacity-0 group-hover:opacity-100" />
        </button>
        <button
          onClick={onClose}
          aria-label="Minimize"
          className="flex h-3 w-3 items-center justify-center rounded-full border border-black/10 bg-[#FFBD2E]"
        >
          <BsDash className="text-[8px] text-[#5c3d00] opacity-0 group-hover:opacity-100" />
        </button>
        <button
          onClick={onToggleMaximize}
          aria-label={maximized ? "Restore" : "Maximize"}
          className="flex h-3 w-3 items-center justify-center rounded-full border border-black/10 bg-[#27C93F]"
        >
          {maximized ? (
            <BsArrowsAngleContract className="text-[7px] text-[#0a3d0a] opacity-0 group-hover:opacity-100" />
          ) : (
            <BsArrowsAngleExpand className="text-[7px] text-[#0a3d0a] opacity-0 group-hover:opacity-100" />
          )}
        </button>
      </div>

      <div className="flex items-center gap-2 font-mono text-[0.78rem] tracking-wide text-muted">
        <span className="text-cyan">413x</span>
        <span className="opacity-40">/</span>
        <span className="capitalize text-fg">{activeTab}</span>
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
