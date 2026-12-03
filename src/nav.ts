import {
  Bot,
  Briefcase,
  Compass,
  FolderGit2,
  GraduationCap,
  Map,
  Radar,
  UserRound,
  type LucideIcon,
} from "lucide-react";
import type { ModuleId } from "./types";

export interface NavItem {
  id: ModuleId;
  path: string;
  label: string;
  short: string;
  eyebrow: string;
  icon: LucideIcon;
}

export const NAV_ITEMS: NavItem[] = [
  {
    id: "discover",
    path: "/discover",
    label: "Discover",
    short: "Clarity",
    eyebrow: "Career clarity engine",
    icon: Compass,
  },
  {
    id: "roadmap",
    path: "/roadmap",
    label: "Roadmap",
    short: "Milestones",
    eyebrow: "Dynamic milestone timeline",
    icon: Map,
  },
  {
    id: "learn",
    path: "/learn",
    label: "Learn & Upskill",
    short: "Learning",
    eyebrow: "Adaptive micro-curriculum",
    icon: GraduationCap,
  },
  {
    id: "build",
    path: "/build",
    label: "Build & Showcase",
    short: "Proof",
    eyebrow: "Proof-of-work studio",
    icon: FolderGit2,
  },
  {
    id: "opportunities",
    path: "/opportunities",
    label: "Opportunities",
    short: "Radar",
    eyebrow: "Hackathons & grants radar",
    icon: Radar,
  },
  {
    id: "identity",
    path: "/identity",
    label: "Professional Identity",
    short: "Identity",
    eyebrow: "Resume & portfolio card",
    icon: UserRound,
  },
  {
    id: "jobs",
    path: "/jobs",
    label: "Internships & Jobs",
    short: "Jobs",
    eyebrow: "Smart match & prep arena",
    icon: Briefcase,
  },
  {
    id: "agent",
    path: "/agent",
    label: "AI Career Agent",
    short: "Agent",
    eyebrow: "Contextual copilot",
    icon: Bot,
  },
];

export const navById = (id: ModuleId) => NAV_ITEMS.find((n) => n.id === id) ?? NAV_ITEMS[0];
