import {
  Users,
  FileText,
  AlertTriangle,
  Megaphone,
  Bell,
  Clock,
  CheckCircle2,
  UserX,
} from "lucide-react";
import { StatCard } from "@/components/ui/stat-card";
import type { DashboardStats } from "../_types";

interface Props {
  stats: DashboardStats;
}

export function StatCards({ stats }: Props) {
  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <StatCard
          title="Cư dân đang ở"
          value={stats.tenantsActive}
          icon={Users}
          trend={{ value: 3.2, label: "so tháng trước" }}
        />
        <StatCard
          title="Đã chuyển đi"
          value={stats.tenantsMovedOut}
          icon={UserX}
          description="Tháng này"
        />
        <StatCard
          title="Hóa đơn chưa thu"
          value={stats.billsUnpaid}
          icon={FileText}
          description={`${stats.billsOverdue} quá hạn`}
        />
        <StatCard
          title="Sự cố đang mở"
          value={stats.issuesNew + stats.issuesInProgress}
          icon={AlertTriangle}
          description={`${stats.issuesNew} mới · ${stats.issuesPendingReview} chờ đánh giá`}
        />
      </div>

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <StatCard title="Bài đăng tuần này" value={stats.postsThisWeek} icon={Megaphone} />
        <StatCard
          title="Thông báo hôm nay"
          value={stats.notificationsToday}
          icon={Bell}
          description={`${stats.notificationsThisWeek} tuần này`}
        />
        <StatCard title="Sự cố đang xử lý" value={stats.issuesInProgress} icon={Clock} />
        <StatCard
          title="Chờ đánh giá"
          value={stats.issuesPendingReview}
          icon={CheckCircle2}
          description="Cư dân chưa đánh giá"
        />
      </div>
    </div>
  );
}
