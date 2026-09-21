"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface PremiumChartCardProps extends React.HTMLAttributes<HTMLDivElement> {
  title: string;
  subtitle?: string;
  delay?: number;
}

function PremiumChartCard({
  className,
  title,
  subtitle,
  delay = 0,
  children,
  ...props
}: PremiumChartCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        type: "spring",
        stiffness: 80,
        damping: 20,
        delay,
      }}
      whileHover={{ y: -4 }}
      className={cn(
        "group relative overflow-hidden rounded-[2.5rem] border p-8",
        "transition-all duration-500",
        className,
      )}
      style={{
        borderColor: "var(--border)",
        background: "var(--surface)",
        boxShadow: "var(--shadow-lg)",
      }}
    >
      {/* Animated background gradient */}
      <motion.div
        className="pointer-events-none absolute -top-32 -right-32 h-64 w-64 rounded-full opacity-0 blur-3xl transition-opacity duration-700 group-hover:opacity-100"
        style={{
          background: "radial-gradient(circle, var(--primary-light) 0%, transparent 60%)",
        }}
      />

      {/* Liquid glass effect on hover */}
      <div
        className="pointer-events-none absolute inset-0 rounded-[2.5rem] opacity-0 transition-opacity duration-500 group-hover:opacity-100"
        style={{
          border: "1px solid oklch(1 0 0 / 0.08)",
          boxShadow: "inset 0 1px 0 oklch(1 0 0 / 0.08)",
        }}
      />

      <div className="relative z-10">
        {/* Header */}
        <div className="mb-6 flex items-start justify-between">
          <div>
            <motion.h3
              className="text-lg font-semibold tracking-tight"
              style={{ color: "var(--text-primary)" }}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: delay + 0.1 }}
            >
              {title}
            </motion.h3>
            {subtitle && (
              <motion.p
                className="mt-1 text-xs"
                style={{ color: "var(--text-muted)" }}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: delay + 0.15 }}
              >
                {subtitle}
              </motion.p>
            )}
          </div>
        </div>

        {/* Content */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: delay + 0.2, duration: 0.6 }}
        >
          {children}
        </motion.div>
      </div>
    </motion.div>
  );
}

export { PremiumChartCard };
