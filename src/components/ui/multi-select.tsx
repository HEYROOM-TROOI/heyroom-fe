"use client";

import * as React from "react";
import { Check, ChevronDown, Loader2, Search, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useDebounce } from "@/lib/hooks/use-debounce";
import { cn } from "@/lib/utils";

export interface MultiSelectOption {
  value: string;
  label: string;
  description?: string;
  disabled?: boolean;
}

export interface MultiSelectProps {
  options: MultiSelectOption[];
  value: string[];
  onValueChange: (values: string[]) => void;

  /** External search handler — debounced. If omitted, falls back to local label filtering. */
  onSearchChange?: (query: string) => void;
  isLoading?: boolean;
  searchDebounce?: number;

  label?: React.ReactNode;
  placeholder?: string;
  searchPlaceholder?: string;
  emptyText?: string;
  error?: string;
  disabled?: boolean;
  required?: boolean;

  /** Show "Chọn tất cả" toggle. */
  showSelectAll?: boolean;

  className?: string;
  triggerClassName?: string;
  contentClassName?: string;
  id?: string;
}

export function MultiSelect({
  options,
  value,
  onValueChange,
  onSearchChange,
  isLoading = false,
  searchDebounce = 400,
  label,
  placeholder,
  searchPlaceholder,
  emptyText,
  error,
  disabled,
  required,
  showSelectAll = true,
  className,
  triggerClassName,
  contentClassName,
  id,
}: MultiSelectProps) {
  const t = useTranslations("common");
  const resolvedPlaceholder = placeholder ?? t("components.multiSelect.placeholder");
  const resolvedSearchPlaceholder =
    searchPlaceholder ?? t("components.multiSelect.searchPlaceholder");
  const resolvedEmptyText = emptyText ?? t("components.multiSelect.empty");
  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const debouncedQuery = useDebounce(query, searchDebounce);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const listboxId = React.useId();

  const inputId =
    id ?? (typeof label === "string" ? label.toLowerCase().replace(/\s+/g, "-") : undefined);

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

  const selectedSet = React.useMemo(() => new Set(value), [value]);
  const selectedCount = value.length;
  const allSelected =
    visibleOptions.length > 0 && visibleOptions.every((o) => selectedSet.has(o.value));

  const summary = React.useMemo(() => {
    if (selectedCount === 0) return null;
    if (selectedCount <= 2) {
      return options
        .filter((o) => selectedSet.has(o.value))
        .map((o) => o.label)
        .join(", ");
    }
    return t("components.multiSelect.selectedCount", { count: selectedCount });
  }, [options, selectedSet, selectedCount, t]);

  const toggle = (val: string) => {
    if (selectedSet.has(val)) {
      onValueChange(value.filter((v) => v !== val));
    } else {
      onValueChange([...value, val]);
    }
  };

  const handleSelectAll = () => {
    if (allSelected) {
      const remaining = value.filter((v) => !visibleOptions.some((o) => o.value === v));
      onValueChange(remaining);
    } else {
      const merged = new Set(value);
      visibleOptions.forEach((o) => merged.add(o.value));
      onValueChange(Array.from(merged));
    }
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    onValueChange([]);
  };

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
              !summary && "text-muted-foreground",
              triggerClassName,
            )}
          >
            <span className="truncate text-left">{summary ?? resolvedPlaceholder}</span>
            <span className="flex shrink-0 items-center gap-1">
              {selectedCount > 0 && !disabled && (
                <span
                  role="button"
                  tabIndex={-1}
                  aria-label={t("components.multiSelect.clear")}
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
            aria-multiselectable
            className="max-h-64 overflow-y-auto p-1"
            aria-busy={isLoading}
          >
            {isLoading ? (
              <div className="flex items-center justify-center py-6">
                <Loader2 className="text-muted-foreground size-5 animate-spin" />
              </div>
            ) : visibleOptions.length === 0 ? (
              <div className="text-muted-foreground px-2 py-6 text-center text-sm">
                {resolvedEmptyText}
              </div>
            ) : (
              <>
                {showSelectAll && (
                  <>
                    <button
                      type="button"
                      onClick={handleSelectAll}
                      className="hover:bg-accent hover:text-accent-foreground flex w-full items-center gap-2 rounded-sm px-2 py-1.5 text-left text-sm font-medium outline-none"
                    >
                      <Check
                        className={cn(
                          "size-4 shrink-0",
                          allSelected ? "opacity-100" : "opacity-0",
                        )}
                      />
                      {allSelected
                        ? t("components.multiSelect.deselectAll")
                        : t("components.multiSelect.selectAll")}
                    </button>
                    <div className="bg-border -mx-1 my-1 h-px" />
                  </>
                )}
                {visibleOptions.map((opt) => {
                  const active = selectedSet.has(opt.value);
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      role="option"
                      aria-selected={active}
                      disabled={opt.disabled}
                      onClick={() => toggle(opt.value)}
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
                })}
              </>
            )}
          </div>
        </PopoverContent>
      </Popover>

      {error && <p className="text-destructive text-xs">{error}</p>}
    </div>
  );
}
