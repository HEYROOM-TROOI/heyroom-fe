import { ChevronRight } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import { Link } from "@/i18n/navigation";

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export function Breadcrumbs({
  items,
  className,
}: {
  items: BreadcrumbItem[];
  className?: string;
}) {
  const t = useTranslations("navigation.breadcrumbs");
  return (
    <nav
      aria-label={t("ariaLabel")}
      className={cn("flex flex-wrap items-center gap-1.5 text-sm", className)}
    >
      {items.map((item, index) => {
        const isLast = index === items.length - 1;
        return (
          <span key={`${item.label}-${index}`} className="contents">
            {item.href && !isLast ? (
              <Link
                href={item.href}
                className="text-slate-500 transition-colors hover:text-[#9a4b11]"
              >
                {item.label}
              </Link>
            ) : (
              <span
                aria-current={isLast ? "page" : undefined}
                className={isLast ? "font-medium text-slate-900" : "text-slate-500"}
              >
                {item.label}
              </span>
            )}
            {!isLast ? <ChevronRight className="size-3.5 text-slate-400" /> : null}
          </span>
        );
      })}
    </nav>
  );
}
