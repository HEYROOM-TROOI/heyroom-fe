import * as React from "react";
import { cn } from "@/lib/utils";

interface TextareaProps extends React.ComponentProps<"textarea"> {
  label?: string;
  error?: string;
}

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, label, error, id, ...props }, ref) => {
    const inputId = id ?? label?.toLowerCase().replace(/\s+/g, "-");

    const renderLabel = () => {
      if (label && label.endsWith(" *")) {
        return (
          <>
            {label.slice(0, -2)} <span className="text-red-500">*</span>
          </>
        );
      }
      return label;
    };

    return (
      <div className="flex flex-col gap-1.5">
        {label && (
          <label
            htmlFor={inputId}
            className="text-sm font-medium text-[var(--text-secondary)]"
          >
            {renderLabel()}
          </label>
        )}
        <textarea
          ref={ref}
          id={inputId}
          data-slot="textarea"
          className={cn(
            "flex min-h-20 w-full rounded-[var(--radius-md)] border border-[var(--border)]",
            "bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text-primary)]",
            "placeholder:text-[var(--text-muted)]",
            "shadow-xs transition-[color,box-shadow,border-color]",
            "resize-y outline-none",
            "focus-visible:border-[var(--border-active)] focus-visible:ring-2 focus-visible:ring-[var(--primary-muted)]",
            "disabled:cursor-not-allowed disabled:opacity-50",
            error && "border-[var(--danger)] focus-visible:ring-[var(--danger-muted)]",
            className,
          )}
          {...props}
        />
        {error && <p className="text-xs text-[var(--danger)]">{error}</p>}
      </div>
    );
  },
);
Textarea.displayName = "Textarea";

export { Textarea };
