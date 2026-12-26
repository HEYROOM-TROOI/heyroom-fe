import { cn } from "@/lib/utils";
import { Breadcrumbs, type BreadcrumbItem } from "./breadcrumbs";

interface PageHeaderProps {
  title: string;
  description?: string;
  actions?: React.ReactNode;
  className?: string;
  breadcrumbs?: BreadcrumbItem[];
}

export function PageHeader({
  title,
  description,
  actions,
  className,
  breadcrumbs,
}: PageHeaderProps) {
  return (
    <div className={cn("space-y-3", className)}>
      {breadcrumbs?.length ? <Breadcrumbs items={breadcrumbs} /> : null}
      <div className="flex items-start justify-between gap-4 max-sm:flex-wrap max-sm:gap-y-3">
        <div className="max-sm:min-w-0 max-sm:flex-[1_1_13rem]">
          <h1 className="text-xl font-semibold" style={{ color: "var(--text-primary)" }}>
            {title}
          </h1>
          {description ? (
            <p className="mt-1 text-sm" style={{ color: "var(--text-muted)" }}>
              {description}
            </p>
          ) : null}
        </div>
        {actions ? (
          <div className="flex shrink-0 items-center gap-2 max-sm:min-w-0 max-sm:shrink max-sm:flex-wrap">
            {actions}
          </div>
        ) : null}
      </div>
    </div>
  );
}
