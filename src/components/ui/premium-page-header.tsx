"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface PremiumPageHeaderProps extends React.HTMLAttributes<HTMLDivElement> {
  title: string;
  description?: string;
}

function PremiumPageHeader({
  className,
  title,
  description,
  ...props
}: PremiumPageHeaderProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        type: "spring",
        stiffness: 100,
        damping: 20,
      }}
      className={cn("relative overflow-hidden rounded-[2.5rem] border p-8 md:p-10", className)}
      style={{
        background: "var(--surface)",
        borderColor: "var(--border)",
        boxShadow: "var(--shadow-diffusion)",
      }}
    >
      {/* Animated gradient mesh background */}
      <motion.div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 140% 100% at 50% -30%, var(--primary-light), transparent 65%)",
        }}
        animate={{
          opacity: [0.3, 0.5, 0.3],
          scale: [1, 1.05, 1],
        }}
        transition={{
          duration: 8,
          repeat: Infinity,
          repeatType: "reverse",
        }}
      />

      {/* Liquid glass refraction layer */}
      <div
        className="pointer-events-none absolute inset-0 rounded-[2.5rem]"
        style={{
          border: "1px solid oklch(1 0 0 / 0.1)",
          boxShadow: "inset 0 1px 0 oklch(1 0 0 / 0.15)",
        }}
      />

      {/* Content */}
      <div className="relative z-10">
        <motion.h1
          className="text-4xl font-bold tracking-tighter md:text-5xl"
          style={{ color: "var(--text-primary)" }}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          {title}
        </motion.h1>
        {description && (
          <motion.p
            className="mt-3 text-sm leading-relaxed md:text-base"
            style={{ color: "var(--text-muted)" }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
          >
            {description}
          </motion.p>
        )}
      </div>
    </motion.div>
  );
}

export { PremiumPageHeader };
