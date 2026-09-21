export interface DashboardStats {
  tenantsActive: number;
  tenantsMovedOut: number;
  billsUnpaid: number;
  billsOverdue: number;
  issuesNew: number;
  issuesInProgress: number;
  issuesPendingReview: number;
  postsThisWeek: number;
  notificationsToday: number;
  notificationsThisWeek: number;
}

export interface RecentIssue {
  id: string;
  title: string;
  room: string;
  priority: "critical" | "high" | "medium" | "low";
  status: "open" | "assigned" | "in_progress";
  time: string;
}

export interface OverdueBill {
  id: string;
  tenant: string;
  room: string;
  amount: number;
  daysPast: number;
}

export interface ApartmentIssueRank {
  id: string;
  name: string;
  building: string;
  openIssues: number;
  resolved: number;
}
