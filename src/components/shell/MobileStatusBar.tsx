"use client";

import { useEffect, useRef, useState } from "react";
import { useClock } from "@/lib/useClock";

/* ── Animated mobile-data bars ──────────────────────────────────────── */
function MobileDataIcon() {
  const [active, setActive] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setActive((p) => (p + 1) % 4);
    }, 600);
    return () => clearInterval(id);
  }, []);

  const heights = [4, 7, 10, 13];

  return (
    <span
      aria-label="Mobile data"
      className="flex items-end gap-[2px]"
      style={{ height: 14 }}
    >
      {heights.map((h, i) => (
        <span
          key={i}
          style={{
            width: 3,
            height: h,
            borderRadius: 1,
            backgroundColor: "currentColor",
            opacity: i <= active ? 1 : 0.25,
            transition: "opacity 0.3s ease",
          }}
        />
      ))}
    </span>
  );
}

/* ── WiFi icon (also reused by MobileControlCenter) ───────────────────── */
export function WifiIcon({ width = 16, height = 12 }: { width?: number; height?: number }) {
  return (
    <svg
      aria-label="WiFi"
      width={width}
      height={height}
      viewBox="0 0 16 12"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M8 9.5a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3Z"
        fill="currentColor"
      />
      <path
        d="M4.93 6.93A4.5 4.5 0 0 1 8 5.75a4.5 4.5 0 0 1 3.07 1.18l1.06-1.06A6 6 0 0 0 8 4.25a6 6 0 0 0-4.13 1.62l1.06 1.06Z"
        fill="currentColor"
        opacity="0.75"
      />
      <path
        d="M1.76 4.24A8.5 8.5 0 0 1 8 1.75a8.5 8.5 0 0 1 6.24 2.49l1.06-1.06A10 10 0 0 0 8 .25 10 10 0 0 0 .7 3.18l1.06 1.06Z"
        fill="currentColor"
        opacity="0.45"
      />
    </svg>
  );
}

/* ── Battery icon ───────────────────────────────────────────────────── */
function BatteryIcon({ level = 0.72 }: { level?: number }) {
  const fillWidth = Math.round(level * 18);
  const fillColor = level > 0.2 ? "currentColor" : "#ef4444";

  return (
    <svg
      aria-label={`Battery ${Math.round(level * 100)}%`}
      width="25"
      height="13"
      viewBox="0 0 25 13"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <rect
        x="0.5"
        y="0.5"
        width="21"
        height="12"
        rx="3"
        stroke="currentColor"
        strokeOpacity="0.55"
      />
      <path
        d="M22 4v5c1.1-.5 1.8-1.4 1.8-2.5S23.1 4.5 22 4Z"
        fill="currentColor"
        fillOpacity="0.45"
      />
      <rect
        x="2"
        y="2"
        width={fillWidth}
        height="9"
        rx="1.5"
        fill={fillColor}
        opacity={level > 0.2 ? 0.9 : 1}
      />
    </svg>
  );
}

/* ── Exported status bar strip ──────────────────────────────────────── */
export function MobileStatusBar({
  className = "",
  onControlCenter,
}: {
  className?: string;
  /** Called when user swipes down from the right-side icon cluster */
  onControlCenter?: () => void;
}) {
  const time = useClock({ hour: "numeric", minute: "2-digit" });
  const iconsRef = useRef<HTMLDivElement>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  /* ── swipe-down gesture on the right icon cluster ── */
  function handleTouchStart(e: React.TouchEvent) {
    const t = e.touches[0];
    touchStartRef.current = { x: t.clientX, y: t.clientY };
  }

  function handleTouchEnd(e: React.TouchEvent) {
    if (!touchStartRef.current) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - touchStartRef.current.x;
    const dy = t.clientY - touchStartRef.current.y;
    touchStartRef.current = null;

    // Must be primarily downward (dy > 20) and not too horizontal
    if (dy > 20 && Math.abs(dx) < dy * 1.5) {
      onControlCenter?.();
    }
  }

  return (
    <div
      className={`flex items-center justify-between px-5 pt-3 pb-1 ${className}`}
    >
      {/* left — time */}
      <span className="min-w-[48px] font-mono text-[13px] font-semibold text-fg">
        {time ?? ""}
      </span>

      {/* right — status icons (swipe-down trigger zone) */}
      <div
        ref={iconsRef}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        onClick={onControlCenter}   /* click support alongside the swipe gesture */
        role="button"
        aria-label="Open Control Centre"
        className="flex cursor-pointer items-center gap-2 rounded-[3px] px-2 py-1 text-fg transition-colors active:bg-surface-2"
      >
        <MobileDataIcon />
        <WifiIcon />
        <BatteryIcon level={0.72} />
      </div>
    </div>
  );
}
