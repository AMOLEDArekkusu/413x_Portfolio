"use client";

import { motion } from "motion/react";
import { PortfolioIcon } from "@/components/shell/PortfolioIcon";
import { MobileStatusBar } from "@/components/shell/MobileStatusBar";

export function MobileHome({
  onOpen,
  onControlCenter,
}: {
  onOpen: () => void;
  onControlCenter: () => void;
}) {
  return (
    <div className="fixed inset-0 z-30 flex flex-col md:hidden">
      {/* iOS-style status bar — swipe down from icons to open CC */}
      <MobileStatusBar onControlCenter={onControlCenter} />

      {/* home content */}
      <div className="flex flex-1 flex-col items-center justify-center gap-3">
        <motion.button
          onClick={onOpen}
          whileTap={{ scale: 0.9 }}
          aria-label="Open Portfolio"
          className="flex flex-col items-center gap-2"
        >
          <PortfolioIcon size={72} />
          <span className="text-sm font-medium text-fg">Portfolio</span>
        </motion.button>
        <p className="mt-6 font-mono text-[11px] uppercase tracking-widest text-muted">
          &gt; tap to open<span className="animate-pulse">_</span>
        </p>
      </div>
    </div>
  );
}
