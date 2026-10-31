export type IssueStatus =
  | "open"
  | "assigned"
  | "in_progress"
  | "pending_parts"
  | "resolved"
  | "closed";
export type IssuePriority = "critical" | "high" | "medium" | "low";
export type IssueCategory =
  | "electrical"
  | "plumbing"
  | "structural"
  | "appliance"
  | "internet"
  | "cleaning"
  | "security"
  | "other";

export interface Issue {
  id: string;
  title: string;
  category: IssueCategory;
  priority: IssuePriority;
  status: IssueStatus;
  room: string;
  building: string;
  reporter: string;
  assignee: string | null;
  createdAt: string;
}
