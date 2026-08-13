"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { RiDvdFill } from "react-icons/ri";

type DesktopShortcut = {
  id: string;
  label: string;
  icon: React.ReactNode;
};

const shortcuts: DesktopShortcut[] = [
  {
    id: "os-iso",
    label: "About OS.iso",
    icon: <RiDvdFill className="text-cyan-glow" style={{ fontSize: 28 }} />,
  },
];

function ShortcutIcon({ shortcut, onOpen }: { shortcut: DesktopShortcut; onOpen: () => void }) {
  const [selected, setSelected] = useState(false);

  return (
    <motion.button
      onClick={() => setSelected((s) => !s)}
      onDoubleClick={() => {
        setSelected(true);
        onOpen();
      }}
      onBlur={() => setSelected(false)}
      whileTap={{ scale: 0.9 }}
      aria-label={shortcut.label}
      className="flex flex-col items-center gap-1.5 outline-none"
    >
      <div
        className={`flex h-14 w-14 items-center justify-center rounded-md border shadow-lg transition-colors ${
          selected
            ? "border-cyan/50 bg-cyan/15"
            : "border-cyan/25 bg-ink"
        }`}
      >
        {shortcut.icon}
      </div>
      <span
        className={`max-w-[80px] whitespace-normal break-words rounded-sm px-1 py-0.5 text-center font-mono text-[11px] font-medium leading-tight transition-colors ${
          selected
            ? "bg-cyan/20 text-cyan-glow"
            : "text-fg drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)]"
        }`}
      >
        {shortcut.label}
      </span>
    </motion.button>
  );
}

export function DesktopShortcuts({ onOpenIso }: { onOpenIso: () => void }) {
  return (
    <div className="absolute right-4 top-10 z-20 hidden flex-col gap-4 md:flex">
      {shortcuts.map((s) => (
        <ShortcutIcon key={s.id} shortcut={s} onOpen={onOpenIso} />
      ))}
    </div>
  );
}
