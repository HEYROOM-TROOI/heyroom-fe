"use client";

import React from "react";
import { Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { motion, AnimatePresence } from "framer-motion";
import { SearchX, ChevronLeft, ChevronRight, Box } from "lucide-react";
import { cn } from "@/lib/utils";

// ─── Types ───────────────────────────────────────────────────────────────────

interface StatChip {
  label: string;
  value: string | number;
  color?: string;
  icon?: React.ReactNode;
}

interface SummaryCard {
  label: string;
  value: string | number;
  icon?: React.ReactNode;
  accent?: "primary" | "success" | "warning" | "danger" | "neutral";
}

interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface PaginationConfig {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

interface DataTablePageProps {
  title: string;
  description?: string;
  icon?: React.ReactNode;
  stats?: StatChip[];
  summaryCards?: SummaryCard[];
  breadcrumbs?: BreadcrumbItem[];
  actions?: React.ReactNode;
  filters?: React.ReactNode;
  isLoading?: boolean;
  isEmpty?: boolean;
  hasError?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyIcon?: React.ReactNode;
  children: React.ReactNode;
  pagination?: PaginationConfig;
  className?: string;
}

// ─── Skeleton (Light shimmer) ─────────────────────────────────────────────────

function SkeletonRows() {
  return (
    <div className="divide-y divide-gray-100">
      {Array.from({ length: 8 }).map((_, i) => (
        <div key={i} className="flex items-center gap-4 px-6 py-4">
          <div className="skeleton h-8 w-8 rounded-lg" />
          <div className="flex-1 space-y-2">
            <div
              className="skeleton h-3.5 rounded"
              style={{ width: `${35 + ((i * 17) % 30)}%` }}
            />
            <div
              className="skeleton h-3 rounded"
              style={{ width: `${15 + ((i * 11) % 20)}%` }}
            />
          </div>
          <div className="skeleton h-6 w-20 rounded-full" />
          <div className="skeleton h-6 w-16 rounded-full" />
          <div className="skeleton ml-auto h-8 w-8 rounded-lg" />
        </div>
      ))}
    </div>
  );
}

// ─── Empty State ──────────────────────────────────────────────────────────────

function EmptyState({
  title,
  description,
  icon,
}: {
  title?: string;
  description?: string;
  icon?: React.ReactNode;
}) {
  const t = useTranslations("common");
  const resolvedTitle = title ?? t("components.dataTable.emptyTitle");
  const resolvedDescription = description ?? t("components.dataTable.emptyDescription");
  return (
    <motion.div
      initial={{ opacity: 0, y: 8, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className="flex flex-col items-center justify-center gap-4 px-4 py-20"
    >
      <motion.div
        animate={{ y: [0, -5, 0] }}
        transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut" }}
      >
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-gray-200 bg-gray-50 shadow-sm">
          {icon || <SearchX className="h-7 w-7 text-gray-400" />}
        </div>
      </motion.div>
      <div className="text-center">
        <p className="text-sm font-semibold text-gray-800">{resolvedTitle}</p>
        <p className="mt-1 max-w-sm text-sm text-gray-500">{resolvedDescription}</p>
      </div>
    </motion.div>
  );
}

// ─── Pagination ───────────────────────────────────────────────────────────────

function InlinePagination({
  page,
  pageSize,
  total,
  totalPages,
  onPageChange,
}: PaginationConfig) {
  const t = useTranslations("common");
  const from = (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);

  return (
    <div className="flex items-center justify-between px-6 py-3">
      <p className="text-xs text-gray-500">
        <span className="font-medium text-gray-700">
          {from}–{to}
        </span>{" "}
        {t("components.pagination.results", { total })}
      </p>

      <div className="flex items-center gap-1">
        <button
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
          className="hover:bg-brand-50 hover:text-brand-500 inline-flex h-7 w-7 items-center justify-center rounded-md text-gray-500 transition-colors disabled:pointer-events-none disabled:opacity-40"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
        </button>

        {Array.from({ length: totalPages }, (_, i) => i + 1)
          .filter((p) => p === 1 || p === totalPages || Math.abs(p - page) <= 1)
          .map((p, idx, arr) => {
            const prev = arr[idx - 1];
            const isActive = p === page;
            return (
              <React.Fragment key={p}>
                {prev && p - prev > 1 && <span className="px-1 text-xs text-gray-400">…</span>}
                <button
                  onClick={() => onPageChange(p)}
                  className={cn(
                    "inline-flex h-7 min-w-7 items-center justify-center rounded-md px-2 text-xs font-medium transition-all",
                    isActive
                      ? "bg-brand-500 text-white shadow-xs"
                      : "hover:bg-brand-50 hover:text-brand-500 text-gray-600",
                  )}
                >
                  {p}
                </button>
              </React.Fragment>
            );
          })}

        <button
          onClick={() => onPageChange(page + 1)}
          disabled={page >= totalPages}
          className="hover:bg-brand-50 hover:text-brand-500 inline-flex h-7 w-7 items-center justify-center rounded-md text-gray-500 transition-colors disabled:pointer-events-none disabled:opacity-40"
        >
          <ChevronRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

const summaryCardStyles: Record<
  NonNullable<SummaryCard["accent"]>,
  { iconBg: string; iconColor: string }
> = {
  primary: { iconBg: "bg-brand-50", iconColor: "text-brand-500" },
  success: { iconBg: "bg-success-50", iconColor: "text-success-600" },
  warning: { iconBg: "bg-warning-50", iconColor: "text-warning-500" },
  danger: { iconBg: "bg-error-50", iconColor: "text-error-500" },
  neutral: { iconBg: "bg-gray-100", iconColor: "text-gray-500" },
};

export function DataTablePage({
  title,
  description,
  icon,
  stats,
  summaryCards,
  breadcrumbs,
  actions,
  filters,
  isLoading = false,
  isEmpty = false,
  hasError = false,
  emptyTitle,
  emptyDescription,
  emptyIcon,
  children,
  pagination,
  className,
}: DataTablePageProps) {
  const t = useTranslations("common");
  return (
    <div className={cn("flex flex-col gap-4 md:gap-5", className)}>
      {/* ── Breadcrumb ── */}
      {breadcrumbs && breadcrumbs.length > 0 && (
        <motion.nav
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.2 }}
          className="flex items-center gap-1.5 text-sm"
        >
          {breadcrumbs.map((crumb, i) => {
            const isLast = i === breadcrumbs.length - 1;
            return (
              <React.Fragment key={i}>
                {crumb.href && !isLast ? (
                  <Link
                    href={crumb.href}
                    className="text-gray-500 transition-colors hover:text-gray-700"
                  >
                    {crumb.label}
                  </Link>
                ) : (
                  <span
                    className={cn("font-medium", isLast ? "text-gray-800" : "text-gray-500")}
                  >
                    {crumb.label}
                  </span>
                )}
                {!isLast && <ChevronRight className="h-3.5 w-3.5 text-gray-400" />}
              </React.Fragment>
            );
          })}
        </motion.nav>
      )}

      {/* ── Page Header ── */}
      <motion.div
        initial={{ opacity: 0, y: -6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="relative overflow-hidden rounded-2xl border border-gray-200 bg-white p-4 shadow-sm sm:p-5 md:p-6"
      >
        <div
          className="pointer-events-none absolute inset-0"
          style={{ background: "var(--gradient-mesh)", opacity: 1 }}
        />
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-[2px]"
          style={{ background: "var(--gradient-card-accent)", opacity: 0.5 }}
        />

        <div className="relative z-10 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-3">
              {icon && (
                <div className="bg-brand-50 text-brand-500 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-gray-200 shadow-xs">
                  {icon}
                </div>
              )}
              <div>
                <h1 className="text-xl font-bold tracking-tight text-gray-800">{title}</h1>
                {description && <p className="mt-0.5 text-sm text-gray-500">{description}</p>}
              </div>
            </div>

            {stats && stats.length > 0 && (
              <div className="mt-1 flex flex-wrap gap-2">
                {stats.map((stat, i) => (
                  <motion.span
                    key={i}
                    initial={{ opacity: 0, y: 4, scale: 0.92 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ delay: 0.1 + i * 0.05, duration: 0.25 }}
                    className="border-brand-100 bg-brand-50 text-brand-700 inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium"
                  >
                    <span className="font-bold tabular-nums">{stat.value}</span>
                    <span className="opacity-75">{stat.label}</span>
                  </motion.span>
                ))}
              </div>
            )}
          </div>

          {actions && (
            <div className="flex shrink-0 items-center gap-2 max-sm:flex-wrap">{actions}</div>
          )}
        </div>
      </motion.div>

      {/* ── Summary Cards ── */}
      {summaryCards && summaryCards.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.05 }}
          className="grid grid-cols-2 gap-4 lg:grid-cols-4"
        >
          {summaryCards.map((card, i) => {
            const styles = summaryCardStyles[card.accent || "neutral"];
            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 8, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ delay: 0.1 + i * 0.06, duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <div
                    className={cn(
                      "flex h-11 w-11 items-center justify-center rounded-xl",
                      styles.iconBg,
                    )}
                  >
                    <span className={styles.iconColor}>
                      {card.icon || <Box className="h-5 w-5" />}
                    </span>
                  </div>
                </div>
                <div className="mt-4">
                  <h4 className="text-2xl font-bold text-gray-800 tabular-nums">
                    {card.value}
                  </h4>
                  <p className="mt-1 text-sm text-gray-500">{card.label}</p>
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      )}

      {/* ── Filter bar ── */}
      {filters && (
        <motion.div
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, delay: 0.07 }}
          data-filters=""
          className="rounded-xl border border-gray-200 bg-white px-4 py-3 shadow-xs"
        >
          {filters}
        </motion.div>
      )}

      {/* ── Table card ── */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
        className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm"
      >
        <AnimatePresence mode="wait">
          {isLoading ? (
            <motion.div
              key="skeleton"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
            >
              <SkeletonRows />
            </motion.div>
          ) : hasError ? (
            <motion.div
              key="error"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
            >
              <EmptyState
                title={t("components.dataTable.errorTitle")}
                description={t("components.dataTable.errorDescription")}
                icon={<SearchX className="h-7 w-7 text-red-500" />}
              />
            </motion.div>
          ) : isEmpty ? (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
            >
              <EmptyState title={emptyTitle} description={emptyDescription} icon={emptyIcon} />
            </motion.div>
          ) : (
            <motion.div
              key="data"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
            >
              {children}
            </motion.div>
          )}
        </AnimatePresence>

        {!isLoading && !isEmpty && pagination && pagination.totalPages > 1 && (
          <div className="border-t border-gray-100 bg-gray-50">
            <InlinePagination {...pagination} />
          </div>
        )}
      </motion.div>
    </div>
  );
}
