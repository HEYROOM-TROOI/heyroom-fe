import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { AlertTriangle, Info, CheckCircle2, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";

const alertVariants = cva(
  "relative flex w-full gap-3 rounded-[var(--radius-lg)] border p-4 text-sm",
  {
    variants: {
      variant: {
        info: "bg-[var(--primary-light)] border-[rgba(70,95,255,0.2)] text-[var(--primary-dark)]",
        warning: "bg-[var(--warning-light)] border-[rgba(217,119,6,0.2)] text-[#92400e]",
        success:
          "bg-[var(--success-light)] border-[rgba(5,150,105,0.2)] text-[var(--success)]",
        error: "bg-[var(--danger-light)] border-[rgba(220,38,38,0.2)] text-[#991b1b]",
      },
    },
    defaultVariants: { variant: "info" },
  },
);

const iconMap = {
  info: Info,
  warning: AlertTriangle,
  success: CheckCircle2,
  error: XCircle,
} as const;

interface AlertBannerProps
  extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof alertVariants> {
  title: string;
  description?: string;
}

function AlertBanner({
  className,
  variant = "info",
  title,
  description,
  ...props
}: AlertBannerProps) {
  const Icon = iconMap[variant ?? "info"];

  return (
    <div
      data-slot="alert-banner"
      role="alert"
      className={cn(alertVariants({ variant }), className)}
      {...props}
    >
      <Icon className="mt-0.5 h-4 w-4 shrink-0" />
      <div>
        <p className="font-medium">{title}</p>
        {description && <p className="mt-0.5">{description}</p>}
      </div>
    </div>
  );
}

export { AlertBanner };
