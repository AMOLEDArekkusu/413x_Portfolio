"use client";

import { useEffect, useRef, useState } from "react";
import { BsCheck2, BsClipboard, BsEnvelopeFill } from "react-icons/bs";
import { useContent } from "@/content/ContentProvider";
import { motion, AnimatePresence } from "motion/react";
import { useTheme } from "@/lib/useTheme";
import { WifiIcon } from "@/components/shell/MobileStatusBar";

/* ── individual control tile ────────────────────────────────────────── */
function ControlTile({
  icon,
  label,
  active,
  onClick,
  accent = "cyan",
}: {
  icon: React.ReactNode;
  label: string;
  active?: boolean;
  onClick?: () => void;
  accent?: "cyan" | "amber" | "violet";
}) {
  const accentMap: Record<string, string> = {
    cyan: "bg-cyan text-surface border-cyan",
    amber: "bg-amber text-surface border-amber",
    violet: "bg-violet text-surface border-violet",
  };
  const inactiveStyle = "bg-surface-2 text-fg border-line";
  const activeStyle = accentMap[accent];

  return (
    <button
      onClick={onClick}
      aria-label={label}
      className={`flex flex-col items-center justify-center gap-1.5 rounded-md border p-3 transition-all duration-200 active:scale-95 ${
        active ? activeStyle : inactiveStyle
      }`}
      style={{ minHeight: 72 }}
    >
      <span className="text-[22px]">{icon}</span>
      <span className="font-sans text-[10px] font-semibold uppercase tracking-wide opacity-80">
        {label}
      </span>
    </button>
  );
}

/* ── sun / moon SVG icons ───────────────────────────────────────────── */
function SunIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="5" fill="currentColor" />
      {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
        <line
          key={deg}
          x1="12"
          y1="2"
          x2="12"
          y2="5"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          transform={`rotate(${deg} 12 12)`}
        />
      ))}
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
      <path
        d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"
        fill="currentColor"
      />
    </svg>
  );
}

/* ── main control center overlay ────────────────────────────────────── */
export function MobileControlCenter({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { dark, toggle } = useTheme();
  const overlayRef = useRef<HTMLDivElement>(null);
  const { profile } = useContent();
  const [copied, setCopied] = useState(false);

  function copyEmail() {
    navigator.clipboard?.writeText(profile.email).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    });
  }

  /* close on backdrop tap or Escape */
  useEffect(() => {
    if (!open) return;
    function handleClick(e: MouseEvent) {
      if (overlayRef.current && e.target === overlayRef.current) onClose();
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

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* backdrop */}
          <motion.div
            ref={overlayRef}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 md:hidden"
            style={{ background: "rgba(0,0,0,0.4)" }}
          />

          {/* panel — slides in from top-right */}
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -16, scale: 0.95 }}
            transition={{ type: "spring", damping: 28, stiffness: 320 }}
            className="fixed top-[calc(0.5rem+env(safe-area-inset-top))] right-3 z-50 w-72 rounded-md border border-line bg-surface p-4 shadow-2xl md:hidden"
          >
            {/* header */}
            <div className="mb-3 flex items-center justify-between">
              <span className="font-mono text-[11px] font-semibold uppercase tracking-widest text-muted">
                &gt; control_centre
              </span>
              <button
                onClick={onClose}
                aria-label="Close Control Centre"
                className="-mr-2 flex h-11 w-11 items-center justify-center rounded-[3px] text-fg text-sm font-bold"
              >
                ✕
              </button>
            </div>

            {/* tiles grid */}
            <div className="grid grid-cols-2 gap-2">
              {/* dark mode toggle */}
              <ControlTile
                icon={dark ? <MoonIcon /> : <SunIcon />}
                label={dark ? "Dark" : "Light"}
                active={dark}
                accent="violet"
                onClick={() => {
                  toggle();
                }}
              />

              {/* WiFi (display only) */}
              <ControlTile
                icon={<WifiIcon width={22} height={16} />}
                label="Wi-Fi"
                active
                accent="cyan"
              />

              {/* contact tiles — replace decorative placeholders with real actions */}
              <a
                href={`mailto:${profile.email}`}
                className="flex flex-col items-center justify-center gap-1.5 rounded-md border border-line bg-surface-2 p-3 text-fg transition-all active:scale-95"
                style={{ minHeight: 72 }}
              >
                <BsEnvelopeFill className="text-[22px]" />
                <span className="font-sans text-[10px] font-semibold uppercase tracking-wide opacity-80">Email</span>
              </a>

              <ControlTile
                icon={copied ? <BsCheck2 /> : <BsClipboard />}
                label={copied ? "Copied" : "Copy email"}
                active={copied}
                accent="amber"
                onClick={copyEmail}
              />
            </div>

            {/* theme row */}
            <div className="mt-3 rounded-md border border-line bg-surface-2 px-3 py-2">
              <div className="mb-1 flex items-center justify-between">
                <span className="font-mono text-[10px] text-muted">Theme</span>
                <span className="font-mono text-[10px] text-fg font-semibold">
                  {dark ? "Dark" : "Light"}
                </span>
              </div>
              {/* toggle track */}
              <button
                onClick={toggle}
                aria-label="Toggle theme"
                className="relative h-7 w-full overflow-hidden rounded-[3px] border border-line bg-surface transition-colors duration-300"
              >
                <motion.span
                  layout
                  animate={{ x: dark ? "calc(100% - 26px)" : 2 }}
                  transition={{ type: "spring", stiffness: 400, damping: 30 }}
                  className="absolute left-0 top-1 flex h-5 w-5 items-center justify-center rounded-[2px] bg-cyan text-[11px] text-ink shadow-md"
                >
                  {dark ? "🌙" : "☀️"}
                </motion.span>
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
