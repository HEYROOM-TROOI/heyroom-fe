"use client";

import * as React from "react";
import { Check, ChevronDown, Loader2, Search, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useDebounce } from "@/lib/hooks/use-debounce";
import { cn } from "@/lib/utils";

export interface SearchableSelectOption {
  value: string;
  label: string;
  description?: string;
  disabled?: boolean;
}

export interface SearchableSelectProps {
  options: SearchableSelectOption[];
  value?: string;
  onValueChange?: (value: string) => void;

  /** External search handler — debounced. If omitted, falls back to local label filtering. */
  onSearchChange?: (query: string) => void;
  /** When true, render Spinner inside dropdown instead of empty state. */
  isLoading?: boolean;
  /** When true, render a small spinner at the bottom while fetching next page. */
  isLoadingMore?: boolean;
  /** Called when user scrolls near the bottom of the dropdown list (infinite scroll). */
  onLoadMore?: () => void;
  /** Debounce delay for onSearchChange. */
  searchDebounce?: number;

  label?: React.ReactNode;
  placeholder?: string;
  searchPlaceholder?: string;
  emptyText?: string;
  error?: string;
  disabled?: boolean;
  required?: boolean;
  clearable?: boolean;
  allowCustomValue?: boolean;
  customValueLabel?: (query: string) => string;
  className?: string;
  triggerClassName?: string;
  contentClassName?: string;
  id?: string;
}

export function SearchableSelect({
  options,
  value,
  onValueChange,
  onSearchChange,
  isLoading = false,
  isLoadingMore = false,
  onLoadMore,
  searchDebounce = 400,
  label,
  placeholder,
  searchPlaceholder,
  emptyText,
  error,
  disabled,
  required,
  clearable = true,
  allowCustomValue = false,
  customValueLabel,
  className,
  triggerClassName,
  contentClassName,
  id,
}: SearchableSelectProps) {
  const t = useTranslations("common");
  const resolvedPlaceholder = placeholder ?? t("components.searchableSelect.placeholder");
  const resolvedSearchPlaceholder =
    searchPlaceholder ?? t("components.searchableSelect.searchPlaceholder");
  const resolvedEmptyText = emptyText ?? t("components.searchableSelect.empty");
  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const debouncedQuery = useDebounce(query, searchDebounce);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const listboxId = React.useId();

  const inputId =
    id ?? (typeof label === "string" ? label.toLowerCase().replace(/\s+/g, "-") : undefined);

  // Push debounced query to consumer for server-side search
  const lastSentRef = React.useRef<string | null>(null);
  React.useEffect(() => {
    if (!onSearchChange) return;
    if (lastSentRef.current === debouncedQuery) return;
    lastSentRef.current = debouncedQuery;
    onSearchChange(debouncedQuery);
  }, [debouncedQuery, onSearchChange]);

  const handleOpenChange = (next: boolean) => {
    setOpen(next);
    if (!next) {
      setQuery("");
      lastSentRef.current = null;
      onSearchChange?.("");
    }
  };

  const selected = React.useMemo(() => {
    const option = options.find((o) => o.value === value);
    if (option) return option;
    return allowCustomValue && value ? { value, label: value } : null;
  }, [allowCustomValue, options, value]);

  // Local label filtering only when no external search handler provided
  const visibleOptions = React.useMemo(() => {
    if (onSearchChange) return options;
    if (!query.trim()) return options;
    const q = query.trim().toLowerCase();
    return options.filter(
      (o) =>
        o.label.toLowerCase().includes(q) ||
        (o.description?.toLowerCase().includes(q) ?? false),
    );
  }, [options, query, onSearchChange]);

  const handleSelect = (next: string) => {
    onValueChange?.(next);
    handleOpenChange(false);
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    onValueChange?.("");
  };
  const trimmedQuery = query.trim();
  const showCustomValue =
    allowCustomValue &&
    trimmedQuery.length > 0 &&
    !visibleOptions.some(
      (option) => option.label.toLowerCase() === trimmedQuery.toLowerCase(),
    );

  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      {label && (
        <label htmlFor={inputId} className="text-foreground text-sm font-medium">
          {label}
          {required && <span className="text-destructive ml-0.5">*</span>}
        </label>
      )}

      <Popover open={open} onOpenChange={handleOpenChange}>
        <PopoverTrigger asChild disabled={disabled}>
          <button
            id={inputId}
            type="button"
            role="combobox"
            aria-expanded={open}
            aria-controls={listboxId}
            aria-haspopup="listbox"
            aria-required={required}
            aria-invalid={!!error}
            disabled={disabled}
            className={cn(
              "border-input bg-background flex h-9 w-full items-center justify-between gap-2 rounded-md border px-3 py-2 text-sm shadow-xs transition-[color,box-shadow] outline-none",
              "focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]",
              "disabled:cursor-not-allowed disabled:opacity-50",
              error && "border-destructive ring-destructive/20",
              !selected && "text-muted-foreground",
              triggerClassName,
            )}
          >
            <span className="truncate text-left">
              {selected ? selected.label : resolvedPlaceholder}
            </span>
            <span className="flex shrink-0 items-center gap-1">
              {clearable && selected && !disabled && (
                <span
                  role="button"
                  tabIndex={-1}
                  aria-label={t("components.searchableSelect.clear")}
                  onClick={handleClear}
                  className="hover:text-foreground text-muted-foreground rounded-sm p-0.5"
                >
                  <X className="size-3.5" />
                </span>
              )}
              <ChevronDown className="text-muted-foreground size-4 opacity-50" />
            </span>
          </button>
        </PopoverTrigger>

        <PopoverContent
          align="start"
          className={cn(
            "w-(--radix-popover-trigger-width) min-w-[16rem] p-0",
            contentClassName,
          )}
          onOpenAutoFocus={(e) => {
            e.preventDefault();
            inputRef.current?.focus();
          }}
        >
          <div className="flex items-center gap-2 border-b px-3 py-2">
            <Search className="text-muted-foreground size-4 shrink-0" />
            <input
              ref={inputRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={resolvedSearchPlaceholder}
              className="placeholder:text-muted-foreground w-full bg-transparent text-sm outline-none"
              autoComplete="off"
            />
          </div>

          <div
            id={listboxId}
            role="listbox"
            className="max-h-64 overflow-y-auto p-1"
            aria-busy={isLoading || isLoadingMore}
            onScroll={(e) => {
              if (!onLoadMore || isLoadingMore) return;
              const el = e.currentTarget;
              const threshold = 50;
              if (el.scrollHeight - el.scrollTop - el.clientHeight < threshold) {
                onLoadMore();
              }
            }}
          >
            {isLoading ? (
              <div className="flex items-center justify-center py-6">
                <Loader2 className="text-muted-foreground size-5 animate-spin" />
              </div>
            ) : visibleOptions.length === 0 && !showCustomValue ? (
              <div className="text-muted-foreground px-2 py-6 text-center text-sm">
                {resolvedEmptyText}
              </div>
            ) : (
              visibleOptions.map((opt) => {
                const active = opt.value === value;
                return (
                  <button
                    key={opt.value || "__empty__"}
                    type="button"
                    role="option"
                    aria-selected={active}
                    disabled={opt.disabled}
                    onClick={() => handleSelect(opt.value)}
                    className={cn(
                      "hover:bg-accent hover:text-accent-foreground flex w-full items-center gap-2 rounded-sm px-2 py-1.5 text-left text-sm outline-none",
                      "focus-visible:bg-accent focus-visible:text-accent-foreground",
                      "disabled:pointer-events-none disabled:opacity-50",
                      active && "bg-accent/60",
                    )}
                  >
                    <Check
                      className={cn("size-4 shrink-0", active ? "opacity-100" : "opacity-0")}
                    />
                    <span className="flex-1 truncate">
                      <span className="block truncate">{opt.label}</span>
                      {opt.description && (
                        <span className="text-muted-foreground block truncate text-xs">
                          {opt.description}
                        </span>
                      )}
                    </span>
                  </button>
                );
              })
            )}
            {showCustomValue ? (
              <button
                type="button"
                role="option"
                aria-selected={false}
                onClick={() => handleSelect(trimmedQuery)}
                className="hover:bg-accent hover:text-accent-foreground focus-visible:bg-accent flex w-full items-center gap-2 rounded-sm px-2 py-1.5 text-left text-sm outline-none"
              >
                <Check className="size-4 shrink-0 opacity-0" />
                <span className="truncate font-medium">
                  {customValueLabel
                    ? customValueLabel(trimmedQuery)
                    : t("components.searchableSelect.useCustomValue", { query: trimmedQuery })}
                </span>
              </button>
            ) : null}
            {isLoadingMore && (
              <div className="flex items-center justify-center py-3">
                <Loader2 className="text-muted-foreground size-4 animate-spin" />
              </div>
            )}
          </div>
        </PopoverContent>
      </Popover>

      {error && <p className="text-destructive text-xs">{error}</p>}
    </div>
  );
}
