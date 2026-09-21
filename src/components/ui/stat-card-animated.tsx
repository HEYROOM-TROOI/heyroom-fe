"use client";

import React from "react";
import { motion } from "framer-motion";
import { TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";
import { AnimatedCounter } from "./animated-counter";

interface StatCardAnimatedProps {
  icon: React.ReactNode;
  label: string;
  value: number;
  trend?: string;
  delay?: number;
  className?: string;
}

export function StatCardAnimated({
  icon,
  label,
  value,
  trend,
  delay = 0,
  className,
}: StatCardAnimatedProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay, type: "spring", stiffness: 100 }}
      className={cn(
        "relative overflow-hidden rounded-xl border border-gray-200/50 bg-white/80 p-4 shadow-sm backdrop-blur-xl transition-shadow hover:shadow-md",
        className,
      )}
    >
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-blue-500/10 p-2.5 text-blue-600">{icon}</div>
          <div>
            <p className="text-sm font-medium text-gray-500">{label}</p>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="text-2xl font-bold text-gray-900">
                <AnimatedCounter end={value} duration={1.5} />
              </span>
              {trend && (
                <span className="inline-flex items-center gap-0.5 rounded-full bg-green-50 px-1.5 py-0.5 text-xs font-medium text-green-700 ring-1 ring-green-600/10 ring-inset">
                  <TrendingUp className="h-3 w-3" />
                  {trend}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
      {/* Decorative glow */}
      <div className="absolute -right-4 -bottom-4 h-20 w-20 rounded-full bg-blue-500/5 blur-2xl" />
    </motion.div>
  );
}
