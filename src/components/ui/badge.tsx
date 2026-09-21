import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva } from "class-variance-authority";
import { cn } from "@/lib/utils";
import type { BadgeProps } from "./types";

export type { BadgeVariant } from "./types";

const badgeVariants = cva(
  "inline-flex items-center justify-center rounded-full border px-2.5 py-0.5 text-theme-xs font-medium w-fit whitespace-nowrap shrink-0 gap-1 transition-colors",
  {
    variants: {
      variant: {
        default: "bg-gray-100 text-gray-700 border-gray-200",
        success: "bg-success-50 text-success-700 border-success-200",
        warning: "bg-warning-50 text-warning-600 border-warning-200",
        danger: "bg-error-50 text-error-700 border-error-200",
        info: "bg-brand-50 text-brand-700 border-brand-200",
        secondary: "bg-brand-50 text-brand-700 border-brand-100",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

function Badge({ className, variant, asChild = false, ...props }: BadgeProps) {
  const Comp = asChild ? Slot : "span";
  return <Comp className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
