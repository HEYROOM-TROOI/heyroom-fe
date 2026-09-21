export type IncidentStatus =
  | "open"
  | "assigned"
  | "in_progress"
  | "pending_parts"
  | "resolved"
  | "closed"
  | "cancelled";

export type IncidentPriority = "low" | "medium" | "high" | "critical";

export type IncidentCategory =
  | "electrical"
  | "plumbing"
  | "structural"
  | "appliance"
  | "internet"
  | "cleaning"
  | "security"
  | "other";

export interface IncidentTimeline {
  id: string;
  action: string;
  note?: string;
  actorId: string;
  actorName: string;
  createdAt: string;
}

export interface Incident {
  id: string;
  title: string;
  description: string;
  category: IncidentCategory;
  priority: IncidentPriority;
  status: IncidentStatus;
  reportedById: string;
  reportedByName: string;
  assignedToId?: string;
  assignedToName?: string;
  buildingId: string;
  apartmentId?: string;
  roomId?: string;
  images?: string[];
  resolvedAt?: string;
  timeline: IncidentTimeline[];
  createdAt: string;
  updatedAt: string;
}
