"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useQuery } from "@tanstack/react-query";
import { CircleAlert, TicketPercent, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { previewVoucher, type VoucherPrice } from "@/lib/api/promotions";
import { parseApiError } from "@/lib/utils/api-error";

/**
 * The price of one plan with a code. Keyed by the order, so changing plan or period prices it again;
 * the server re-checks the code when the order is created.
 */
export function useVoucherPrice(order: {
  code: string;
  planCode: string;
  periodMonths: number;
  purpose: "ONBOARDING" | "RENEWAL";
  enabled?: boolean;
}) {
  const locale = useLocale() as "vi" | "en";
  const { code, planCode, periodMonths, purpose, enabled = true } = order;
  const query = useQuery({
    queryKey: ["/api/v1/vouchers/preview", purpose, code, planCode, periodMonths],
    queryFn: () =>
      previewVoucher({ code, plan_code: planCode, period_months: periodMonths, purpose }),
    enabled: enabled && code !== "",
    retry: false,
    staleTime: 30_000,
  });
  return {
    price: query.isSuccess ? (query.data.data ?? null) : null,
    error: query.isError
      ? // The message names the body field first ("code: ..."); visitors only need the reason.
        parseApiError(query.error, locale).message.replace(/^[\w.]+: /, "")
      : null,
    loading: query.isFetching && !query.data,
  };
}

export function VoucherField({
  code,
  onCodeChange,
  price,
  error,
  loading,
  disabled,
}: {
  code: string;
  onCodeChange: (code: string) => void;
  price: VoucherPrice | null;
  error: string | null;
  loading: boolean;
  disabled?: boolean;
}) {
  const t = useTranslations("promotions.field");
  const [draft, setDraft] = useState("");

  return (
    <div className="rounded-2xl border border-dashed border-[#e88022]/60 bg-[#fffaf3] p-4">
      {code ? (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <TicketPercent className="size-5 shrink-0 text-[#b85e15]" aria-hidden />
          <span className="font-mono text-sm font-semibold text-slate-900">{code}</span>
          <span aria-live="polite" className="min-w-0 flex-1 text-sm">
            {loading ? (
              <span className="text-slate-600">{t("checking")}</span>
            ) : error ? (
              <span className="inline-flex items-center gap-1.5 text-rose-700">
                <CircleAlert className="size-4 shrink-0" aria-hidden /> {error}
              </span>
            ) : price ? (
              <span className="text-emerald-800">{t("applied")}</span>
            ) : null}
          </span>
          {!disabled && (
            <Button
              type="button"
              size="sm"
              variant="ghost"
              leftIcon={<X />}
              onClick={() => onCodeChange("")}
            >
              {t("remove")}
            </Button>
          )}
        </div>
      ) : (
        <div className="flex flex-wrap items-end gap-3">
          <div className="min-w-56 flex-1 sm:max-w-xs">
            <Input
              label={t("label")}
              placeholder={t("placeholder")}
              maxLength={40}
              autoCapitalize="characters"
              autoComplete="off"
              value={draft}
              disabled={disabled}
              onChange={(event) => setDraft(event.target.value.toUpperCase())}
              onKeyDown={(event) => {
                // Inside the application form Enter would submit the whole step.
                if (event.key !== "Enter") return;
                event.preventDefault();
                if (draft.trim()) onCodeChange(draft.trim());
              }}
            />
          </div>
          <Button
            type="button"
            variant="outline"
            disabled={disabled || !draft.trim()}
            onClick={() => onCodeChange(draft.trim())}
          >
            {t("apply")}
          </Button>
        </div>
      )}
    </div>
  );
}
