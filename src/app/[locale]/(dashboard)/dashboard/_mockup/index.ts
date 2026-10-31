import type { DashboardStats, RecentIssue, OverdueBill, ApartmentIssueRank } from "../_types";

export const mockStats: DashboardStats = {
  tenantsActive: 142,
  tenantsMovedOut: 18,
  billsUnpaid: 23,
  billsOverdue: 7,
  issuesNew: 4,
  issuesInProgress: 11,
  issuesPendingReview: 3,
  postsThisWeek: 5,
  notificationsToday: 12,
  notificationsThisWeek: 48,
};

export const recentIssues: RecentIssue[] = [
  {
    id: "1",
    title: "Điều hòa phòng A101 không mát",
    room: "A101",
    priority: "high",
    status: "open",
    time: "2 giờ trước",
  },
  {
    id: "2",
    title: "Vòi nước bị chảy nhỏ giọt",
    room: "B205",
    priority: "medium",
    status: "assigned",
    time: "5 giờ trước",
  },
  {
    id: "3",
    title: "Bóng đèn hành lang tầng 3 hỏng",
    room: "C3xx",
    priority: "low",
    status: "in_progress",
    time: "hôm qua",
  },
  {
    id: "4",
    title: "Ổ điện phòng B104 bị cháy",
    room: "B104",
    priority: "critical",
    status: "open",
    time: "30 phút trước",
  },
];

export const topOverdueBills: OverdueBill[] = [
  { id: "1", tenant: "Nguyễn Văn A", room: "A101", amount: 4500000, daysPast: 15 },
  { id: "2", tenant: "Trần Thị B", room: "B205", amount: 3200000, daysPast: 12 },
  { id: "3", tenant: "Lê Văn C", room: "C312", amount: 5800000, daysPast: 9 },
  { id: "4", tenant: "Phạm Thị D", room: "A203", amount: 2900000, daysPast: 7 },
];

export const topApartments: ApartmentIssueRank[] = [
  { id: "1", name: "A101", building: "Tòa A", openIssues: 3, resolved: 12 },
  { id: "2", name: "B205", building: "Tòa B", openIssues: 2, resolved: 8 },
  { id: "3", name: "C312", building: "Tòa C", openIssues: 2, resolved: 5 },
  { id: "4", name: "A203", building: "Tòa A", openIssues: 1, resolved: 9 },
  { id: "5", name: "B104", building: "Tòa B", openIssues: 1, resolved: 6 },
];
