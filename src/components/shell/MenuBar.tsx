"use client";

import { useEffect, useRef, useState } from "react";
import {
  BsBluetooth,
  BsBroadcast,
  BsSliders,
  BsVolumeUp,
  BsEthernet,
  BsMoonStarsFill,
  BsSunFill,
} from "react-icons/bs";
import { useClock } from "@/lib/useClock";
import { useTheme } from "@/lib/useTheme";

const staticIcons = [BsVolumeUp, BsEthernet, BsBluetooth];

/* ── Control-Center dropdown ─────────────────────────────────── */
function ControlCenter({ onClose }: { onClose: () => void }) {
  const { dark, toggle } = useTheme();
  const ref = useRef<HTMLDivElement>(null);

  // Close on outside click
  useEffect(() => {
    function handle(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        onClose();
      }
    }
    document.addEventListener("mousedown", handle);
    return () => document.removeEventListener("mousedown", handle);
  }, [onClose]);

  return (
    <div
      ref={ref}
      className="absolute right-0 top-[calc(100%+4px)] z-50 w-64 rounded-md border border-line bg-surface shadow-2xl"
      style={{ boxShadow: "0 0 0 1px var(--line), 0 20px 50px -12px rgba(0,0,0,0.5)" }}
    >
      {/* Header */}
      <div className="px-4 pt-3 pb-2">
        <p className="text-[11px] font-semibold uppercase tracking-widest text-muted">
          &gt; control_centre
        </p>
      </div>

      <div className="signal-divider mx-3 w-auto" />

      {/* Appearance row */}
      <div className="px-4 py-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          {dark ? (
            <BsMoonStarsFill className="text-violet text-[15px]" />
          ) : (
            <BsSunFill className="text-amber text-[15px]" />
          )}
          <div>
            <p className="text-[13px] font-semibold text-fg">Appearance</p>
            <p className="text-[11px] text-muted">{dark ? "Dark" : "Light"} Mode</p>
          </div>
        </div>

        {/* Toggle switch */}
        <button
          id="theme-toggle"
          onClick={toggle}
          aria-label="Toggle dark mode"
          className={`relative h-5 w-10 overflow-hidden rounded-sm border transition-colors duration-300 focus:outline-none ${
            dark ? "border-violet bg-violet/15" : "border-cyan bg-cyan/15"
          }`}
        >
          <span
            className={`absolute left-0.5 top-0.5 h-3.5 w-3.5 rounded-[2px] shadow transition-transform duration-300 ${
              dark ? "translate-x-[22px] bg-violet" : "translate-x-0 bg-cyan"
            }`}
          />
        </button>
      </div>

      <div className="signal-divider mx-3 w-auto" />

      {/* Footer label */}
      <p className="px-4 py-2 text-center font-mono text-[10px] text-muted">
        {"// more controls coming soon"}
      </p>
    </div>
  );
}

/* ── MenuBar ─────────────────────────────────────────────────── */
export function MenuBar({ appOpen }: { appOpen: boolean }) {
  const time = useClock({
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  });

  const [ccOpen, setCcOpen] = useState(false);

  return (
    <header className="fixed inset-x-0 top-0 z-50 hidden h-7 items-center justify-between border-b border-line bg-surface px-4 md:flex">
      {/* Left: app name */}
      <div className="flex items-center gap-2 text-fg">
        <BsBroadcast className="text-[13px] text-cyan" />
        <span className="text-[13px] font-bold">{appOpen ? "Portfolio" : "Finder"}</span>
      </div>

      {/* Right: status icons */}
      <div className="flex items-center gap-3.5 text-muted">
        {staticIcons.map((Icon, i) => (
          <Icon key={i} className="text-[13px]" />
        ))}

        {/* Sliders — opens Control Center */}
        <div className="relative">
          <button
            id="control-center-btn"
            aria-label="Control Center"
            onClick={() => setCcOpen((o) => !o)}
            className={`rounded p-0.5 transition-colors hover:bg-black/10 dark:hover:bg-white/10 ${
              ccOpen ? "bg-black/10 dark:bg-white/10" : ""
            }`}
          >
            <BsSliders className="text-[13px]" />
          </button>

          {ccOpen && <ControlCenter onClose={() => setCcOpen(false)} />}
        </div>

        <span className="relative flex h-1.5 w-1.5">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-cyan-glow opacity-75" />
          <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-cyan" />
        </span>
        <span className="font-mono text-[12px] tabular-nums text-fg">{time ?? ""}</span>
      </div>
    </header>
  );
}
