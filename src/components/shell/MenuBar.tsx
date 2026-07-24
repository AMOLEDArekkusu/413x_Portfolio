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
      className="absolute right-0 top-[calc(100%+4px)] z-50 w-64 rounded-2xl border border-white/30 bg-white/70 shadow-2xl backdrop-blur-2xl dark:border-white/10 dark:bg-black/60"
      style={{ boxShadow: "0 20px 60px -10px rgba(0,0,0,0.35)" }}
    >
      {/* Header */}
      <div className="px-4 pt-4 pb-2">
        <p className="text-[11px] font-semibold uppercase tracking-widest text-muted">
          Control Centre
        </p>
      </div>

      <div className="h-px mx-3 bg-gradient-to-r from-transparent via-line to-transparent" />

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

        {/* Toggle pill */}
        <button
          id="theme-toggle"
          onClick={toggle}
          aria-label="Toggle dark mode"
          className={`relative h-6 w-11 rounded-full transition-colors duration-300 focus:outline-none ${
            dark ? "bg-violet" : "bg-cyan"
          }`}
        >
          <span
            className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform duration-300 ${
              dark ? "translate-x-5" : "translate-x-0"
            }`}
          />
        </button>
      </div>

      <div className="h-px mx-3 bg-gradient-to-r from-transparent via-line to-transparent" />

      {/* Footer label */}
      <p className="px-4 py-2 text-center text-[10px] text-muted">
        More controls coming soon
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
    <header className="fixed inset-x-0 top-0 z-50 hidden h-7 items-center justify-between border-b border-white/40 bg-white/60 px-4 backdrop-blur-xl md:flex dark:border-white/10 dark:bg-black/50">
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

        <span className="h-3 w-3 rounded-full bg-gradient-to-br from-cyan-glow via-violet-glow to-amber-glow" />
        <span className="font-mono text-[12px] tabular-nums text-fg">{time ?? ""}</span>
      </div>
    </header>
  );
}
