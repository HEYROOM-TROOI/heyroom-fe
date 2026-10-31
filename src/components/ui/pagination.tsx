"use client";

import * as React from "react";
import { ChevronLeft, ChevronRight, MoreHorizontal } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import type { PaginationMeta } from "@/lib/types";

// ─── shadcn/ui-style Pagination primitives ────────────────────────────────────

function PaginationRoot({ className, ...props }: React.ComponentProps<"nav">) {
  return (
    <nav
      role="navigation"
      aria-label="pagination"
      data-slot="pagination"
      className={cn("mx-auto flex w-full justify-center", className)}
      {...props}
    />
  );
}

function PaginationContent({ className, ...props }: React.ComponentProps<"ul">) {
  return (
    <ul
      data-slot="pagination-content"
      className={cn("flex flex-row items-center gap-1", className)}
      {...props}
    />
  );
}

function PaginationItem({ className, ...props }: React.ComponentProps<"li">) {
  return <li data-slot="pagination-item" className={cn(className)} {...props} />;
}

interface PaginationLinkProps extends React.ComponentProps<"button"> {
  isActive?: boolean;
}

function PaginationLink({ className, isActive, ...props }: PaginationLinkProps) {
  return (
    <button
      data-slot="pagination-link"
      aria-current={isActive ? "page" : undefined}
      className={cn(
        "inline-flex h-8 min-w-8 items-center justify-center rounded-[var(--radius-md)] px-2 text-xs font-medium transition-all",
        "focus-visible:ring-2 focus-visible:ring-[var(--primary)] focus-visible:outline-none",
        "disabled:pointer-events-none disabled:opacity-50",
        isActive
          ? "bg-[var(--primary)] text-white shadow-sm"
          : "text-[var(--text-secondary)] hover:bg-[var(--primary-light)] hover:text-[var(--primary)]",
        className,
      )}
      {...props}
    />
  );
}

function PaginationPrevious({ className, ...props }: React.ComponentProps<"button">) {
  const t = useTranslations("common");
  return (
    <button
      data-slot="pagination-previous"
      className={cn(
        "inline-flex h-8 w-8 items-center justify-center rounded-[var(--radius-md)] text-[var(--text-muted)] transition-colors",
        "hover:bg-[var(--primary-light)] hover:text-[var(--primary)]",
        "disabled:pointer-events-none disabled:opacity-40",
        "focus-visible:ring-2 focus-visible:ring-[var(--primary)] focus-visible:outline-none",
        className,
      )}
      {...props}
    >
      <ChevronLeft className="h-4 w-4" />
      <span className="sr-only">{t("pagination.previous")}</span>
    </button>
  );
}

function PaginationNext({ className, ...props }: React.ComponentProps<"button">) {
  const t = useTranslations("common");
  return (
    <button
      data-slot="pagination-next"
      className={cn(
        "inline-flex h-8 w-8 items-center justify-center rounded-[var(--radius-md)] text-[var(--text-muted)] transition-colors",
        "hover:bg-[var(--primary-light)] hover:text-[var(--primary)]",
        "disabled:pointer-events-none disabled:opacity-40",
        "focus-visible:ring-2 focus-visible:ring-[var(--primary)] focus-visible:outline-none",
        className,
      )}
      {...props}
    >
      <ChevronRight className="h-4 w-4" />
      <span className="sr-only">{t("pagination.next")}</span>
    </button>
  );
}

function PaginationEllipsis({ className, ...props }: React.ComponentProps<"span">) {
  const t = useTranslations("common");
  return (
    <span
      data-slot="pagination-ellipsis"
      aria-hidden
      className={cn("flex h-8 w-8 items-center justify-center", className)}
      {...props}
    >
      <MoreHorizontal className="h-4 w-4 text-[var(--text-muted)]" />
      <span className="sr-only">{t("components.pagination.morePages")}</span>
    </span>
  );
}

// ─── Convenience Pagination used across list pages ────────────────────────────

interface PaginationProps {
  meta: PaginationMeta;
  onPageChange: (page: number) => void;
  className?: string;
}

function Pagination({ meta, onPageChange, className }: PaginationProps) {
  const t = useTranslations("common");
  const { page, totalPages, total, pageSize } = meta;
  const from = (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);

  const pages = Array.from({ length: totalPages }, (_, i) => i + 1).filter(
    (p) => p === 1 || p === totalPages || Math.abs(p - page) <= 1,
  );

  return (
    <div className={cn("flex items-center justify-between px-5 py-3", className)}>
      <p className="text-xs text-[var(--text-muted)]">
        <span className="font-medium text-[var(--text-secondary)]">
          {from}–{to}
        </span>{" "}
        {t("components.pagination.results", { total })}
      </p>

      <div className="flex items-center gap-0.5">
        <PaginationPrevious onClick={() => onPageChange(page - 1)} disabled={page <= 1} />

        {pages.map((p, idx) => {
          const prev = pages[idx - 1];
          return (
            <React.Fragment key={p}>
              {prev && p - prev > 1 && <PaginationEllipsis />}
              <PaginationLink isActive={p === page} onClick={() => onPageChange(p)}>
                {p}
              </PaginationLink>
            </React.Fragment>
          );
        })}

        <PaginationNext onClick={() => onPageChange(page + 1)} disabled={page >= totalPages} />
      </div>
    </div>
  );
}

export {
  Pagination,
  PaginationRoot,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationPrevious,
  PaginationNext,
  PaginationEllipsis,
};
