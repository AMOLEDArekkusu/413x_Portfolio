"use client";

import { useState } from "react";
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
import { useContent } from "@/content/ContentProvider";
import type { TabId } from "@/components/shell/tabs";

type DockAccent = "cyan" | "amber" | "violet";

type DockApp = {
  id: string;
  label: string;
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
      icon: BsChatDotsFill,
      accent: "violet",
      onClick: () => onLaunchTab("elsewhere"),
    },
    {
      id: "safari",
      label: "Safari",
      icon: BsCompassFill,
      accent: "cyan",
      onClick: () => onLaunchTab("projects"),
    },
    {
      id: "mail",
      label: "Mail",
      icon: BsEnvelopeFill,
      accent: "amber",
      onClick: () => {
        window.location.href = `mailto:${email}`;
      },
    },
    {
      id: "notes",
      label: "Notes",
      icon: BsJournalText,
      accent: "cyan",
      onClick: () => onLaunchTab("academic"),
    },
    {
      id: "terminal",
      label: "Terminal",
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
      aria-label={app.label}
      className="relative"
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
      <span
        className={`absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-sm border border-ink-line bg-ink px-2 py-1 font-mono text-[11px] text-cyan-glow shadow-md transition-opacity ${
          hover ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      >
        {app.label}
      </span>
    </button>
  );
}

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
  const [trashBounce, setTrashBounce] = useState(0);

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-30 hidden justify-center md:flex">
      <div className="pointer-events-auto flex items-center gap-2.5 rounded-lg border border-line bg-surface px-3 py-2.5 shadow-lg">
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
          aria-label="Open Portfolio"
          className="relative"
        >
          <motion.div
            animate={{ y: hover ? -8 : 0, scale: hover ? 1.12 : 1 }}
            transition={{ type: "spring", stiffness: 400, damping: 18 }}
          >
            <PortfolioIcon size={44} />
          </motion.div>
          <span
            className={`absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-sm border border-ink-line bg-ink px-2 py-1 font-mono text-[11px] text-cyan-glow shadow-md transition-opacity ${
              hover ? "opacity-100" : "pointer-events-none opacity-0"
            }`}
          >
            Portfolio
          </span>
          <span
            className={`absolute -bottom-2 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full transition-opacity ${
              open ? "bg-fg opacity-60" : "opacity-0"
            }`}
          />
        </button>

        <Divider />

        <button
          onClick={() => setTrashBounce((b) => b + 1)}
          aria-label="Trash"
          className="group relative"
        >
          <motion.div
            key={trashBounce}
            initial={false}
            whileHover={{ y: -8 }}
            style={{ width: 44, height: 44 }}
            className="flex items-center justify-center rounded-md border border-line bg-surface-2 shadow-md"
          >
            <motion.div
              animate={trashBounce > 0 ? { rotate: [0, -12, 10, -6, 0] } : {}}
              transition={{ duration: 0.5, ease: "easeOut" }}
            >
              <BsTrash3Fill className="text-muted" style={{ fontSize: 18 }} />
            </motion.div>
          </motion.div>
          <span className="absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-sm border border-ink-line bg-ink px-2 py-1 font-mono text-[11px] text-cyan-glow opacity-0 shadow-md transition-opacity group-hover:opacity-100">
            Trash
          </span>
        </button>
      </div>
    </div>
  );
}
