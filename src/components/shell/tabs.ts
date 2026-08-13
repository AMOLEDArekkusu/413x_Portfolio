import {
  BsGrid1X2Fill,
  BsFolder2,
  BsTools,
  BsMortarboard,
  BsBriefcaseFill,
  BsShare,
} from "react-icons/bs";
import type { IconType } from "react-icons";

export type TabId = "dashboard" | "projects" | "skills" | "academic" | "experience" | "elsewhere";

export type TabDef = {
  id: TabId;
  label: string;
  icon: IconType;
};

export const TABS: TabDef[] = [
  { id: "dashboard", label: "Dashboard", icon: BsGrid1X2Fill },
  { id: "projects", label: "Projects", icon: BsFolder2 },
  { id: "skills", label: "Skills", icon: BsTools },
  { id: "academic", label: "Academic", icon: BsMortarboard },
  { id: "experience", label: "Experience", icon: BsBriefcaseFill },
  { id: "elsewhere", label: "Elsewhere", icon: BsShare },
];
