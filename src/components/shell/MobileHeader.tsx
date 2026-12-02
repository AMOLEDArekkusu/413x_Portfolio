"use client";

import { BsChevronLeft, BsMoonStarsFill, BsSunFill } from "react-icons/bs";
import { useContent } from "@/content/ContentProvider";
import { useTheme } from "@/lib/useTheme";
import { tabDef, type TabId } from "@/components/shell/tabs";

/**
 * Compact in-app header (one 56px row). The phone already draws a real
 * status bar, so we don't fake a second one here — the vertical space goes
 * to content. Theme toggle is one tap away for reading in bright light / at night.
 */
export function MobileHeader({
  activeTab,
  onClose,
}: {
  activeTab: TabId;
  onClose: () => void;
}) {
  const { profile } = useContent();
  const { dark, toggle } = useTheme();
  const title = activeTab === "dashboard" ? profile.alias : tabDef(activeTab).label;

  return (
    <header className="sticky top-0 z-10 border-b border-line bg-surface/95 pt-[env(safe-area-inset-top)] backdrop-blur md:hidden">
      <div className="flex h-14 items-center gap-1 px-1.5">
        <button
          onClick={onClose}
          aria-label="Back to home screen"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md text-fg active:bg-surface-2"
        >
          <BsChevronLeft className="text-[18px]" />
        </button>
        <h1 className="min-w-0 flex-1 truncate font-display text-[1.65rem] leading-none tracking-wide text-fg">
          {title}
        </h1>
        <button
          onClick={toggle}
          aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md text-fg active:bg-surface-2"
        >
          {dark ? <BsSunFill className="text-[17px]" /> : <BsMoonStarsFill className="text-[16px]" />}
        </button>
      </div>
    </header>
  );
}
