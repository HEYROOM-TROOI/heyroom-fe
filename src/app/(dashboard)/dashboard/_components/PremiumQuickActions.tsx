"use client";

import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import {
  Users,
  FileText,
  AlertTriangle,
  Bell,
  Megaphone,
  Building2,
  ArrowRight,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import * as React from "react";

const actions: { href: string; label: string; icon: LucideIcon; color: string }[] = [
  { href: "/tenants/create", label: "Thêm cư dân mới", icon: Users, color: "var(--primary)" },
  { href: "/bills/create", label: "Tạo hóa đơn", icon: FileText, color: "var(--primary)" },
  {
    href: "/incidents/create",
    label: "Ghi nhận sự cố",
    icon: AlertTriangle,
    color: "oklch(0.70 0.12 65)",
  },
  {
    href: "/notifications/create",
    label: "Gửi thông báo",
    icon: Bell,
    color: "oklch(0.60 0.15 250)",
  },
  {
    href: "/posts/create",
    label: "Đăng bài mới",
    icon: Megaphone,
    color: "oklch(0.65 0.13 310)",
  },
  {
    href: "/buildings",
    label: "Quản lý tòa nhà",
    icon: Building2,
    color: "oklch(0.55 0.12 220)",
  },
];

function MagneticButton({
  href,
  label,
  icon: Icon,
  color,
  index,
}: {
  href: string;
  label: string;
  icon: LucideIcon;
  color: string;
  index: number;
}) {
  const buttonRef = React.useRef<HTMLAnchorElement>(null);
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const x = useSpring(useTransform(mouseX, [-50, 50], [-8, 8]), {
    stiffness: 150,
    damping: 15,
  });
  const y = useSpring(useTransform(mouseY, [-50, 50], [-8, 8]), {
    stiffness: 150,
    damping: 15,
  });

  const handleMouseMove = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (!buttonRef.current) return;
    const rect = buttonRef.current.getBoundingClientRect();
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
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{
        type: "spring",
        stiffness: 100,
        damping: 20,
        delay: index * 0.05,
      }}
    >
      <motion.a
        href={href}
        ref={buttonRef}
        style={{ x, y }}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className="group relative flex items-center gap-3 overflow-hidden rounded-2xl border px-4 py-3.5 text-sm font-medium transition-all duration-300"
        whileHover={{
          scale: 1.02,
          borderColor: color,
        }}
        whileTap={{ scale: 0.98 }}
      >
        {/* Animated background gradient on hover */}
        <motion.div
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          style={{
            background: `linear-gradient(135deg, ${color}15 0%, transparent 100%)`,
          }}
        />

        {/* Icon with breathing animation */}
        <motion.div
          className="relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
          style={{
            background: `${color}15`,
          }}
          animate={{
            scale: [1, 1.05, 1],
          }}
          transition={{
            duration: 2.5,
            repeat: Infinity,
            repeatType: "reverse",
            delay: index * 0.2,
          }}
        >
          <Icon className="h-5 w-5" style={{ color }} />
        </motion.div>

        {/* Label */}
        <span className="relative z-10 flex-1" style={{ color: "var(--text-primary)" }}>
          {label}
        </span>

        {/* Animated arrow */}
        <motion.div
          className="relative z-10"
          animate={{
            x: [0, 4, 0],
          }}
          transition={{
            duration: 1.5,
            repeat: Infinity,
            repeatType: "reverse",
          }}
        >
          <ArrowRight
            className="h-4 w-4 opacity-0 transition-opacity group-hover:opacity-100"
            style={{ color }}
          />
        </motion.div>
      </motion.a>
    </motion.div>
  );
}

export function PremiumQuickActions() {
  return (
    <div className="flex flex-col gap-3">
      {actions.map((action, index) => (
        <MagneticButton key={action.href} {...action} index={index} />
      ))}
    </div>
  );
}
