import * as React from "react";
import { cn } from "@/lib/utils";

interface InputProps extends React.ComponentProps<"input"> {
  label?: React.ReactNode;
  error?: string;
  leftElement?: React.ReactNode;
  rightElement?: React.ReactNode;
  containerClassName?: string;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    {
      className,
      containerClassName,
      type,
      label,
      error,
      leftElement,
      rightElement,
      id,
      ...props
    },
    ref,
  ) => {
    const inputId =
      id ?? (typeof label === "string" ? label.toLowerCase().replace(/\s+/g, "-") : undefined);

    const renderLabel = () => {
      if (typeof label === "string" && label.endsWith(" *")) {
        return (
          <>
            {label.slice(0, -2)} <span className="text-red-500">*</span>
          </>
        );
      }
      return label;
    };

    return (
      <div className={cn("flex flex-col gap-1.5", containerClassName)}>
        {label && (
          <label
            htmlFor={inputId}
            className="text-sm font-medium text-[var(--text-secondary)]"
          >
            {renderLabel()}
          </label>
        )}
        <div className="relative">
          {leftElement && (
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-[var(--text-muted)]">
              {leftElement}
            </div>
          )}
          <input
            ref={ref}
            type={type}
            id={inputId}
            data-slot="input"
            className={cn(
              "flex h-9 w-full min-w-0 rounded-[var(--radius-md)] border border-[var(--border)]",
              "bg-[var(--surface)] px-3 py-1 text-sm text-[var(--text-primary)]",
              "placeholder:text-[var(--text-muted)]",
              "shadow-xs transition-[color,box-shadow,border-color]",
              "outline-none",
              "focus-visible:border-[var(--border-active)] focus-visible:ring-2 focus-visible:ring-[var(--primary-muted)]",
              "disabled:cursor-not-allowed disabled:opacity-50",
              error && "border-[var(--danger)] focus-visible:ring-[var(--danger-muted)]",
              leftElement && "pl-9",
              rightElement && "pr-9",
              className,
            )}
            {...props}
          />
          {rightElement && (
            <div className="absolute inset-y-0 right-0 flex items-center pr-3 text-[var(--text-muted)]">
              {rightElement}
            </div>
          )}
        </div>
        {error && <p className="text-xs text-[var(--danger)]">{error}</p>}
      </div>
    );
  },
);
Input.displayName = "Input";

export { Input };
