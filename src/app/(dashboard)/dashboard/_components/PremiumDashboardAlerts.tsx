"use client";

import { motion } from "framer-motion";
import { AlertCircle, Clock } from "lucide-react";
import Link from "next/link";

interface Props {
  billsOverdue: number;
  issuesNew: number;
}

export function PremiumDashboardAlerts({ billsOverdue, issuesNew }: Props) {
  if (billsOverdue === 0 && issuesNew === 0) return null;

  const alerts = [];

  if (billsOverdue > 0) {
    alerts.push({
      id: "bills",
      icon: AlertCircle,
      title: "Hóa đơn quá hạn cần xử lý",
      description: `Có ${billsOverdue} hóa đơn quá hạn thanh toán cần thu hồi`,
      href: "/bills?filter=overdue",
      type: "danger" as const,
    });
  }

  if (issuesNew > 0) {
    alerts.push({
      id: "issues",
      icon: Clock,
      title: "Sự cố mới cần xử lý",
      description: `Có ${issuesNew} sự cố mới đang chờ được phân công kỹ thuật viên`,
      href: "/incidents?status=new",
      type: "warning" as const,
    });
  }

  return (
    <motion.div
      className="grid gap-4 md:grid-cols-2"
      initial="hidden"
      animate="visible"
      variants={{
        hidden: { opacity: 0 },
        visible: {
          opacity: 1,
          transition: {
            staggerChildren: 0.1,
          },
        },
      }}
    >
      {alerts.map((alert, index) => {
        const Icon = alert.icon;
        const isDanger = alert.type === "danger";

        return (
          <motion.div
            key={alert.id}
            variants={{
              hidden: { opacity: 0, x: -20 },
              visible: { opacity: 1, x: 0 },
            }}
            transition={{
              type: "spring",
              stiffness: 100,
              damping: 20,
            }}
          >
            <Link href={alert.href} className="group block">
              <motion.div
                className="relative overflow-hidden rounded-[2rem] border p-6 transition-all duration-300"
                style={{
                  borderColor: isDanger ? "var(--danger)" : "oklch(0.70 0.12 65)",
                  background: "var(--surface)",
                  boxShadow: "var(--shadow-md)",
                }}
                whileHover={{
                  scale: 1.02,
                  boxShadow: "0 8px 16px -4px oklch(0 0 0 / 0.08)",
                }}
                whileTap={{ scale: 0.98 }}
              >
                {/* Animated background glow */}
                <motion.div
                  className="pointer-events-none absolute inset-0 opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-100"
                  style={{
                    background: isDanger
                      ? "radial-gradient(circle at 20% 50%, var(--danger-light), transparent 60%)"
                      : "radial-gradient(circle at 20% 50%, oklch(0.95 0.05 65), transparent 60%)",
                  }}
                />

                {/* Content */}
                <div className="relative z-10 flex items-start gap-4">
                  {/* Animated icon */}
                  <motion.div
                    className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl"
                    style={{
                      background: isDanger ? "var(--danger-light)" : "oklch(0.95 0.05 65)",
                    }}
                    animate={{
                      scale: [1, 1.1, 1],
                    }}
                    transition={{
                      duration: 2,
                      repeat: Infinity,
                      repeatType: "reverse",
                    }}
                  >
                    <Icon
                      className="h-6 w-6"
                      style={{ color: isDanger ? "var(--danger)" : "oklch(0.60 0.12 65)" }}
                    />
                  </motion.div>

                  <div className="flex-1 space-y-1">
                    <h4
                      className="font-semibold tracking-tight"
                      style={{ color: "var(--text-primary)" }}
                    >
                      {alert.title}
                    </h4>
                    <p
                      className="text-sm leading-relaxed"
                      style={{ color: "var(--text-muted)" }}
                    >
                      {alert.description}
                    </p>
                  </div>

                  {/* Animated arrow */}
                  <motion.svg
                    className="h-5 w-5 shrink-0 opacity-0 transition-opacity group-hover:opacity-100"
                    style={{ color: "var(--text-muted)" }}
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    animate={{
                      x: [0, 4, 0],
                    }}
                    transition={{
                      duration: 1.5,
                      repeat: Infinity,
                      repeatType: "reverse",
                    }}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 5l7 7-7 7"
                    />
                  </motion.svg>
                </div>
              </motion.div>
            </Link>
          </motion.div>
        );
      })}
    </motion.div>
  );
}
