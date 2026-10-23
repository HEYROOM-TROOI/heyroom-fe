import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva } from "class-variance-authority";
import { cn } from "@/lib/utils";
import type { ButtonProps } from "./types";

export type { ButtonVariant, ButtonSize } from "./types";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-medium transition-all disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0 outline-none focus-visible:ring-2 focus-visible:ring-offset-2",
  {
    variants: {
      variant: {
        primary:
          "bg-brand-500 text-white shadow-xs hover:bg-brand-600 focus-visible:ring-brand-500",
        secondary:
          "bg-white text-gray-700 border border-gray-300 shadow-xs hover:bg-gray-50 hover:border-gray-400 focus-visible:ring-brand-500",
        ghost:
          "text-gray-600 hover:bg-gray-100 hover:text-gray-800 focus-visible:ring-brand-500",
        outline:
          "bg-white text-gray-700 border border-gray-300 shadow-xs hover:bg-gray-50 hover:border-gray-400 focus-visible:ring-brand-500",
        danger:
          "bg-error-50 text-error-700 border border-error-200 hover:bg-error-500 hover:text-white hover:border-transparent focus-visible:ring-error-500",
        link: "text-brand-500 underline-offset-4 hover:underline",
      },
      size: {
        sm: "h-8 px-3 text-xs gap-1.5",
        md: "h-9 px-4 text-sm gap-2",
        lg: "h-10 px-5 text-sm gap-2",
        icon: "h-9 w-9",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  },
);

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant,
      size,
      asChild = false,
      loading,
      disabled,
      leftIcon,
      rightIcon,
      children,
      ...props
    },
    ref,
  ) => {
    const content = (
      <>
        {loading ? (
          <svg className="size-4 animate-spin" viewBox="0 0 24 24" fill="none">
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
            />
          </svg>
        ) : (
          leftIcon
        )}
        {asChild && React.isValidElement<{ children?: React.ReactNode }>(children)
          ? children.props.children
          : children}
        {!loading && rightIcon}
      </>
    );

    if (asChild) {
      const child = React.Children.only(children);
      if (!React.isValidElement<{ children?: React.ReactNode }>(child)) return null;
      return (
        <Slot
          ref={ref}
          className={cn(
            buttonVariants({ variant, size, className }),
            (disabled || loading) && "pointer-events-none opacity-50",
          )}
          aria-disabled={disabled || loading || undefined}
          {...props}
        >
          {React.cloneElement(child, undefined, content)}
        </Slot>
      );
    }

    return (
      <button
        ref={ref}
        className={cn(buttonVariants({ variant, size, className }))}
        disabled={disabled || loading}
        {...props}
      >
        {content}
      </button>
    );
  },
);
Button.displayName = "Button";

export { Button, buttonVariants };
