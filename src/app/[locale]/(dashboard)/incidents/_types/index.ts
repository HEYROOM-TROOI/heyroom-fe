import type { BadgeVariant } from "@/components/ui/badge";
import type { IncidentListItem } from "@/api/models/incidentListItem";
import type { IncidentType } from "@/api/models/incidentType";

export interface SelectOption {
  value: string;
  label: string;
}

export interface StatusConfigItem {
  labelKey: string;
  variant: BadgeVariant;
}

export interface IncidentStats {
  total: number;
  newCount: number;
  inProgressCount: number;
  urgentCount: number;
}

export type IncidentStatusConfig = Record<string, StatusConfigItem>;
export type IncidentPriorityConfig = Record<string, StatusConfigItem>;

export type IncidentList = IncidentListItem[];
export type IncidentTypeList = IncidentType[];
