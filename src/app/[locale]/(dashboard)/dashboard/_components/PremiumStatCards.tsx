"use client";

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
import { PremiumStatCard } from "@/components/ui/premium-stat-card";
import type { DashboardSummaryCards } from "@/api/models";
import { motion } from "framer-motion";

interface Props {
  cards: DashboardSummaryCards;
}

export function PremiumStatCards({ cards }: Props) {
  const row1Cards = [
    {
      title: "Cư dân đang ở",
      value: cards.active_residents.value,
      icon: Users,
      trend:
        cards.active_residents.trend_percent != null
          ? { value: cards.active_residents.trend_percent, label: "so tuần trước" }
          : undefined,
    },
    {
      title: "Đã chuyển đi",
      value: cards.moved_out.value,
      icon: UserX,
      description: "Tháng này",
    },
    {
      title: "Hóa đơn chưa thu",
      value: cards.unpaid_bills.value,
      icon: FileText,
      description: `${cards.unpaid_bills.overdue} quá hạn`,
    },
    {
      title: "Sự cố đang mở",
      value: cards.open_incidents.value,
      icon: AlertTriangle,
      description: `${cards.open_incidents.new} mới`,
    },
  ];

  const row2Cards = [
    {
      title: "Bài đăng tuần này",
      value: cards.posts_this_week.value,
      icon: Megaphone,
      trend:
        cards.posts_this_week.trend_percent != null
          ? { value: cards.posts_this_week.trend_percent, label: "so tuần trước" }
          : undefined,
    },
    {
      title: "Thông báo hôm nay",
      value: cards.notifications_today.value,
      icon: Bell,
      description: `${cards.notifications_today.this_week} tuần này`,
    },
    {
      title: "Sự cố đang xử lý",
      value: cards.incidents_in_progress.value,
      icon: Clock,
      trend:
        cards.incidents_in_progress.trend_available &&
        cards.incidents_in_progress.trend_percent != null
          ? { value: Number(cards.incidents_in_progress.trend_percent), label: "so với trước" }
          : undefined,
    },
    {
      title: "Chờ đánh giá",
      value: cards.pending_review.available ? cards.pending_review.value : "—",
      icon: CheckCircle2,
      description: cards.pending_review.available ? "Cư dân chưa đánh giá" : "Chưa có dữ liệu",
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      {/* Row 1 - Staggered Animation */}
      <motion.div
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
        initial="hidden"
        animate="visible"
        variants={{
          hidden: { opacity: 0 },
          visible: {
            opacity: 1,
            transition: {
              staggerChildren: 0.08,
            },
          },
        }}
      >
        {row1Cards.map((card, index) => (
          <PremiumStatCard key={card.title} {...card} delay={index * 0.08} />
        ))}
      </motion.div>

      {/* Row 2 - Staggered Animation */}
      <motion.div
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
        initial="hidden"
        animate="visible"
        variants={{
          hidden: { opacity: 0 },
          visible: {
            opacity: 1,
            transition: {
              staggerChildren: 0.08,
              delayChildren: 0.32,
            },
          },
        }}
      >
        {row2Cards.map((card, index) => (
          <PremiumStatCard key={card.title} {...card} delay={0.32 + index * 0.08} />
        ))}
      </motion.div>
    </div>
  );
}
