"use client";

import { forwardRef, useRef, useState } from "react";
import { motion } from "motion/react";
import {
  BsChatDotsFill,
  BsCompassFill,
  BsEnvelopeFill,
  BsJournalText,
  BsTerminalFill,
  BsTrash3Fill,
} from "react-icons/bs";
import type { IconType } from "react-icons";
import { PortfolioIcon } from "@/components/shell/PortfolioIcon";
import { TrashTerminal } from "@/components/shell/TrashTerminal";
import { useContent } from "@/content/ContentProvider";
import type { TabId } from "@/components/shell/tabs";

type DockAccent = "cyan" | "amber" | "violet";

type DockApp = {
  id: string;
  label: string;
  /** What the icon actually does — the app name alone ("Safari") doesn't say. */
  hint: string;
  icon: IconType;
  accent: DockAccent;
  onClick: () => void;
};

const accentText: Record<DockAccent, string> = {
  cyan: "text-cyan",
  amber: "text-amber",
  violet: "text-violet",
};

const accentBorder: Record<DockAccent, string> = {
  cyan: "border-cyan/40",
  amber: "border-amber/40",
  violet: "border-violet/40",
};

function getApps(
  onLaunchTab: (tab: TabId) => void,
  email: string,
  githubHref: string,
): DockApp[] {
  return [
    {
      id: "messages",
      label: "Messages",
      hint: "Socials & contact",
      icon: BsChatDotsFill,
      accent: "violet",
      onClick: () => onLaunchTab("elsewhere"),
    },
    {
      id: "safari",
      label: "Safari",
      hint: "Projects",
      icon: BsCompassFill,
      accent: "cyan",
      onClick: () => onLaunchTab("projects"),
    },
    {
      id: "mail",
      label: "Mail",
      hint: "Email me",
      icon: BsEnvelopeFill,
      accent: "amber",
      onClick: () => {
        window.location.href = `mailto:${email}`;
      },
    },
    {
      id: "notes",
      label: "Notes",
      hint: "Academic",
      icon: BsJournalText,
      accent: "cyan",
      onClick: () => onLaunchTab("academic"),
    },
    {
      id: "terminal",
      label: "Terminal",
      hint: "GitHub ↗",
      icon: BsTerminalFill,
      accent: "violet",
      onClick: () => window.open(githubHref, "_blank", "noopener,noreferrer"),
    },
  ];
}

function AppTile({ app, size = 44 }: { app: DockApp; size?: number }) {
  const [hover, setHover] = useState(false);
  const [bounce, setBounce] = useState(0);
  const Icon = app.icon;

  return (
    <button
      onClick={() => {
        setBounce((b) => b + 1);
        setHover(false);
        app.onClick();
      }}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      onFocus={() => setHover(true)}
      onBlur={() => setHover(false)}
      aria-label={`${app.label} — ${app.hint}`}
      className={tileButton}
    >
      <motion.div
        key={bounce}
        animate={{ y: hover ? -8 : [0, 0] }}
        initial={false}
        style={{ width: size, height: size }}
        className={`flex items-center justify-center rounded-md border bg-surface-2 shadow-md ${accentBorder[app.accent]}`}
        transition={{ type: "spring", stiffness: 400, damping: 18 }}
      >
        <motion.div
          animate={bounce > 0 ? { y: [0, -16, 0, -6, 0] } : {}}
          transition={{ duration: 0.55, ease: "easeOut" }}
        >
          <Icon className={accentText[app.accent]} style={{ fontSize: size * 0.42 }} />
        </motion.div>
      </motion.div>
      <DockTip label={app.label} hint={app.hint} />
    </button>
  );
}

/** Shared button classes: visible keyboard focus + `group` for the tooltip. */
const tileButton =
  "group relative rounded-md outline-none focus-visible:ring-2 focus-visible:ring-cyan focus-visible:ring-offset-2 focus-visible:ring-offset-surface";

/**
 * Tooltip above a dock icon. Shown on hover AND keyboard focus, and names
 * the destination, not just the app metaphor. Sits clear of the icon's
 * 8px hover lift so the two never collide.
 */
function DockTip({ label, hint }: { label: string; hint?: string }) {
  return (
    <span
      role="tooltip"
      className="pointer-events-none absolute bottom-[calc(100%+14px)] left-1/2 -translate-x-1/2 whitespace-nowrap rounded-sm border border-ink-line bg-ink px-2 py-1 font-mono text-[11px] text-cyan-glow opacity-0 shadow-md transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
    >
      {label}
      {hint && <span className="text-white/60"> · {hint}</span>}
    </span>
  );
}

/** Trash: wobbles, then opens the TrashTerminal easter egg (see TrashTerminal.tsx). */
const TrashButton = forwardRef<HTMLButtonElement, { clicks: number; terminalOpen: boolean; onClick: () => void }>(
  function TrashButton({ clicks, terminalOpen, onClick }, ref) {
    return (
      <button
        ref={ref}
        onClick={onClick}
        aria-label="Trash"
        aria-haspopup="dialog"
        aria-expanded={terminalOpen}
        className={tileButton}
      >
        <motion.div
          key={clicks}
          initial={false}
          whileHover={{ y: -8 }}
          style={{ width: 44, height: 44 }}
          className="flex items-center justify-center rounded-md border border-line bg-surface-2 shadow-md"
        >
          <motion.div
            animate={clicks > 0 ? { rotate: [0, -12, 10, -6, 0] } : {}}
            transition={{ duration: 0.5, ease: "easeOut" }}
          >
            <BsTrash3Fill className="text-muted" style={{ fontSize: 18 }} />
          </motion.div>
        </motion.div>
        {!terminalOpen && <DockTip label="Trash" hint="Empty" />}
      </button>
    );
  },
);

function Divider() {
  return <span className="mx-1 h-9 w-px self-center bg-line" />;
}

export function Dock({
  open,
  onOpen,
  onLaunchTab,
}: {
  open: boolean;
  onOpen: () => void;
  onLaunchTab: (tab: TabId) => void;
}) {
  const { profile, socials } = useContent();
  const githubHref = socials.find((s) => s.name === "GitHub")?.href ?? "https://github.com";
  const apps = getApps(onLaunchTab, profile.email, githubHref);
  const [hover, setHover] = useState(false);
  // Trash easter egg: every click replays the terminal script; 0 = closed.
  const [trashClicks, setTrashClicks] = useState(0);
  const [trashRun, setTrashRun] = useState(0);
  const trashRef = useRef<HTMLButtonElement>(null);
  const closeTrash = () => {
    setTrashRun(0);
    trashRef.current?.focus(); // hand focus back to where the user was
  };

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-[42] hidden justify-center md:flex">
      <nav aria-label="Dock" className="pointer-events-auto flex items-center gap-2.5 rounded-lg border border-line bg-surface px-3 py-2.5 shadow-lg">
        {apps.map((app) => (
          <AppTile key={app.id} app={app} />
        ))}

        <Divider />

        <button
          onClick={() => {
            setHover(false);
            onOpen();
          }}
          onMouseEnter={() => setHover(true)}
          onMouseLeave={() => setHover(false)}
          onFocus={() => setHover(true)}
          onBlur={() => setHover(false)}
          aria-label={open ? "Portfolio — open" : "Open Portfolio"}
          className={tileButton}
        >
          <motion.div
            animate={{ y: hover ? -8 : 0, scale: hover ? 1.12 : 1 }}
            transition={{ type: "spring", stiffness: 400, damping: 18 }}
          >
            <PortfolioIcon size={44} />
          </motion.div>
          <DockTip label="Portfolio" hint={open ? "Open" : "Launch"} />
          <span
            className={`absolute -bottom-2 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full transition-opacity ${
              open ? "bg-fg opacity-60" : "opacity-0"
            }`}
          />
        </button>

        <Divider />

        <TrashButton
          ref={trashRef}
          clicks={trashClicks}
          terminalOpen={trashRun > 0}
          onClick={() => {
            setTrashClicks((c) => c + 1);
            setTrashRun((r) => r + 1);
          }}
        />
      </nav>

      <TrashTerminal run={trashRun} onClose={closeTrash} />
    </div>
  );
}
