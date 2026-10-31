"use client";

import * as React from "react";
import { InboxIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";

interface EmptyStateProps extends React.HTMLAttributes<HTMLDivElement> {
  title?: string;
  description?: string;
  action?: React.ReactNode;
  icon?: React.ReactNode;
}

function EmptyState({
  className,
  title,
  description,
  action,
  icon,
  ...props
}: EmptyStateProps) {
  const t = useTranslations("common");
  return (
    <div
      data-slot="empty-state"
      className={cn(
        "flex flex-col items-center justify-center gap-3 py-16 text-center",
        className,
      )}
      {...props}
    >
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--primary-light)] text-[var(--primary)]">
        {icon ?? <InboxIcon className="h-7 w-7" />}
      </div>
      <div>
        <p className="text-sm font-semibold text-[var(--text-primary)]">
          {title ?? t("components.empty.title")}
        </p>
        {description && (
          <p className="mt-1 max-w-xs text-xs text-[var(--text-muted)]">{description}</p>
        )}
      </div>
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}

export { EmptyState };
