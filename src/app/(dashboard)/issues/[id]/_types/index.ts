export type IssueDetailStatus =
  | "open"
  | "assigned"
  | "in_progress"
  | "pending_parts"
  | "resolved"
  | "closed";
export type IssueDetailPriority = "critical" | "high" | "medium" | "low";

export interface IssueTimelineItem {
  id: string;
  action: string;
  actor: string;
  note: string;
  time: string;
}

export interface IssuePerson {
  id: string;
  name: string;
  phone: string;
}

export interface IssueDetail {
  id: string;
  title: string;
  description: string;
  category: string;
  priority: IssueDetailPriority;
  status: IssueDetailStatus;
  room: string;
  building: string;
  floor: string;
  reporter: IssuePerson;
  assignee: IssuePerson | null;
  images: string[];
  createdAt: string;
  updatedAt: string;
  timeline: IssueTimelineItem[];
}
