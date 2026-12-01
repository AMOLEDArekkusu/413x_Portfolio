import {
  BsGrid1X2Fill,
  BsFolder2,
  BsTools,
  BsMortarboard,
  BsBriefcaseFill,
  BsShare,
  BsTrophy,
} from "react-icons/bs";
import type { IconType } from "react-icons";

export type TabId = "dashboard" | "projects" | "skills" | "academic" | "experience" | "achievements" | "elsewhere";

export type TabDef = {
  id: TabId;
  label: string;
  /** Shorter label for the cramped mobile nav. */
  shortLabel?: string;
  icon: IconType;
};

export const TABS: TabDef[] = [
  { id: "dashboard", label: "Dashboard", icon: BsGrid1X2Fill },
  { id: "projects", label: "Projects", icon: BsFolder2 },
  { id: "skills", label: "Skills", icon: BsTools },
  { id: "academic", label: "Academic", icon: BsMortarboard },
  { id: "experience", label: "Experience", icon: BsBriefcaseFill },
  { id: "achievements", label: "Achievements", shortLabel: "Awards", icon: BsTrophy },
  { id: "elsewhere", label: "Elsewhere", icon: BsShare },
];
