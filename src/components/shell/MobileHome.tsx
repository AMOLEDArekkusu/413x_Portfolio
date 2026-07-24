"use client";

import { motion } from "motion/react";
import { useClock } from "@/lib/useClock";
import { PortfolioIcon } from "@/components/shell/PortfolioIcon";

export function MobileHome({ onOpen }: { onOpen: () => void }) {
  const time = useClock({ hour: "numeric", minute: "2-digit" });

  return (
    <div className="fixed inset-0 z-30 flex flex-col md:hidden">
      <div className="flex items-center justify-center pt-3 pb-1">
        <span className="font-mono text-[13px] font-semibold text-fg">{time ?? ""}</span>
      </div>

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
          Tap to open
        </p>
      </div>
    </div>
  );
}
