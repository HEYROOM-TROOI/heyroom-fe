import type { LucideIcon } from "lucide-react";

// ─── Types ─────────────────────────────────────────────────────────────────────

export type NavLeaf = { label: string; href: string; icon?: LucideIcon; badge?: number };
export type NavGroup = { label: string; icon: LucideIcon; children: NavLeaf[] };
export type NavItem = NavLeaf | NavGroup | { type: "separator"; label: string };
