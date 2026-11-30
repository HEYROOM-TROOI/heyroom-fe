import type { LucideIcon } from "lucide-react";

// ─── Types ─────────────────────────────────────────────────────────────────────

export type NavLeaf = {
  label: string;
  href: string;
  icon?: LucideIcon;
  badge?: number;
  unavailable?: string;
};
export type NavGroup = {
  label: string;
  icon: LucideIcon;
  children: NavLeaf[];
  activePrefixes?: string[];
};
export type NavItem = NavLeaf | NavGroup | { type: "separator"; label: string };
