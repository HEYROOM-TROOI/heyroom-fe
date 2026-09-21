"use client";

import * as React from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { TrendingUp, TrendingDown } from "lucide-react";
import { cn, formatNumber } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";

interface PremiumStatCardProps extends React.HTMLAttributes<HTMLDivElement> {
  title: string;
  value: number | string;
  description?: string;
  icon?: LucideIcon;
  trend?: { value: number; label: string };
  delay?: number;
}

function PremiumStatCard({
  className,
  title,
  value,
  description,
  icon: Icon,
  trend,
  delay = 0,
  ...props
}: PremiumStatCardProps) {
  const isPositive = trend && trend.value >= 0;
  const cardRef = React.useRef<HTMLDivElement>(null);

  // Magnetic hover effect
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const rotateX = useSpring(useTransform(mouseY, [-100, 100], [2, -2]), {
    stiffness: 100,
    damping: 20,
  });
  const rotateY = useSpring(useTransform(mouseX, [-100, 100], [-2, 2]), {
    stiffness: 100,
    damping: 20,
  });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    mouseX.set(e.clientX - centerX);
    mouseY.set(e.clientY - centerY);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  return (
    <motion.div
      ref={cardRef}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        type: "spring",
        stiffness: 100,
        damping: 20,
        delay,
      }}
      style={{
        rotateX,
        rotateY,
        transformStyle: "preserve-3d",
        borderColor: "var(--border)",
        background: "var(--surface)",
        boxShadow: "var(--shadow-lg)",
      }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      className={cn(
        "group relative cursor-pointer overflow-hidden rounded-[2rem] border p-6 md:p-8",
        "transition-shadow duration-300",
        className,
      )}
    >
      {/* Liquid glass refraction effect */}
      <div
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
        style={{
          background:
            "linear-gradient(135deg, oklch(1 0 0 / 0.05) 0%, transparent 50%, oklch(1 0 0 / 0.05) 100%)",
          border: "1px solid oklch(1 0 0 / 0.1)",
          borderRadius: "inherit",
          boxShadow: "inset 0 1px 0 oklch(1 0 0 / 0.1)",
        }}
      />

      {/* Animated gradient mesh background */}
      <motion.div
        className="pointer-events-none absolute -top-20 -right-20 h-40 w-40 rounded-full opacity-0 blur-3xl transition-opacity duration-700 group-hover:opacity-100"
        style={{
          background: "radial-gradient(circle, var(--primary-light) 0%, transparent 70%)",
        }}
        animate={{
          scale: [1, 1.2, 1],
          opacity: [0, 0.4, 0],
        }}
        transition={{
          duration: 3,
          repeat: Infinity,
          repeatType: "reverse",
        }}
      />

      <div className="relative z-10">
        {/* Icon with breathing animation */}
        <motion.div
          className="flex h-14 w-14 items-center justify-center rounded-2xl"
          style={{ background: "var(--surface-subtle)" }}
          animate={{
            scale: [1, 1.05, 1],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            repeatType: "reverse",
          }}
        >
          {Icon && (
            <Icon
              className="h-7 w-7 transition-transform duration-300 group-hover:scale-110"
              style={{ color: "var(--primary)" }}
            />
          )}
        </motion.div>

        {/* Content */}
        <div className="mt-6 flex items-end justify-between">
          <div className="flex-1">
            <span
              className="text-sm font-medium tracking-tight"
              style={{ color: "var(--text-muted)" }}
            >
              {title}
            </span>
            <motion.h4
              className="mt-2 font-mono text-3xl font-bold tracking-tighter"
              style={{ color: "var(--text-primary)" }}
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{
                type: "spring",
                stiffness: 150,
                damping: 15,
                delay: delay + 0.1,
              }}
            >
              {typeof value === "number" ? formatNumber(value) : value}
            </motion.h4>
            {description && (
              <p
                className="mt-2 text-xs leading-relaxed"
                style={{ color: "var(--text-muted)" }}
              >
                {description}
              </p>
            )}
          </div>
          {trend && (
            <motion.span
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: delay + 0.2 }}
              className="ml-4 inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold"
              style={
                isPositive
                  ? { background: "var(--success-light)", color: "var(--success)" }
                  : { background: "var(--danger-light)", color: "var(--danger)" }
              }
            >
              {isPositive ? (
                <TrendingUp className="h-3.5 w-3.5" />
              ) : (
                <TrendingDown className="h-3.5 w-3.5" />
              )}
              {isPositive ? "+" : ""}
              {trend.value}%
            </motion.span>
          )}
        </div>
      </div>
    </motion.div>
  );
}

export { PremiumStatCard };
