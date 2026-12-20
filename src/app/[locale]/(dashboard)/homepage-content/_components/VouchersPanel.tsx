"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Dialog, DialogContent, DialogFooter } from "@/components/ui/dialog";
import { FormattedNumberInput } from "@/components/ui/formatted-number-input";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getServicePlans } from "@/lib/api/owner-applications";
import {
  VOUCHERS_QUERY_KEY,
  deleteVoucher,
  listVouchers,
  saveVoucher,
  type Voucher,
  type VoucherInput,
} from "@/lib/api/promotions";
import { useFormat } from "@/lib/i18n/use-format";
import { toast } from "@/lib/utils/toast";
import { CheckboxField, LocalizedField, ScheduleFields } from "./fields";
import { scheduleState } from "./schedule";

const EMPTY: VoucherInput = {
  code: "",
  title_vi: "",
  title_en: null,
  description_vi: null,
  description_en: null,
  discount_type: "PERCENT",
  discount_value: 10,
  max_discount: null,
  min_amount: 0,
  purpose: "ALL",
  plan_codes: [],
  period_months: [],
  max_redemptions: 100,
  per_user_limit: 1,
  starts_at: null,
  ends_at: null,
  is_active: true,
  show_on_home: true,
  sort_order: 10,
};
const PURPOSES = ["ALL", "ONBOARDING", "RENEWAL"] as const;
const PERIODS = [1, 6, 12];

const toInput = (voucher: Voucher): VoucherInput => {
  const input = { ...EMPTY };
  for (const key of Object.keys(EMPTY) as Array<keyof VoucherInput>) {
    (input as Record<string, unknown>)[key] = voucher[key];
  }
  return input;
};
const toggle = <T,>(list: T[], item: T) =>
  list.includes(item) ? list.filter((value) => value !== item) : [...list, item];

export function VouchersPanel() {
  const t = useTranslations("promotions.vouchers");
  const tc = useTranslations("promotions.common");
  const fmt = useFormat();
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState<{
    id?: string;
    used: number;
    input: VoucherInput;
  } | null>(null);
  const [deleting, setDeleting] = useState<Voucher | null>(null);
  const query = useQuery({ queryKey: VOUCHERS_QUERY_KEY, queryFn: listVouchers });
  const plans = useQuery({
    queryKey: ["/api/v1/service-plans"],
    queryFn: () => getServicePlans(),
  });
  const paidPlans = (plans.data?.data ?? []).filter((plan) => plan.monthly_price > 0);
  const vouchers = query.data?.data ?? [];
  const refresh = () => queryClient.invalidateQueries({ queryKey: VOUCHERS_QUERY_KEY });
  const save = useMutation({
    mutationFn: () => saveVoucher(editing!.input, editing!.id),
    onSuccess: async () => {
      toast.success(tc("savedSite"));
      setEditing(null);
      await refresh();
    },
    onError: (error) => toast.apiError(error, tc("saveError")),
  });
  const remove = useMutation({
    mutationFn: () => deleteVoucher(deleting!.id),
    onSuccess: async () => {
      toast.success(tc("deleted"));
      setDeleting(null);
      await refresh();
    },
    onError: (error) => toast.apiError(error, tc("deleteError")),
  });
  const input = editing?.input;
  const patch = (value: Partial<VoucherInput>) =>
    setEditing((current) =>
      current ? { ...current, input: { ...current.input, ...value } } : current,
    );
  const percent = input?.discount_type === "PERCENT";
  const valid =
    !!input &&
    /^[A-Z0-9]{4,24}$/.test(input.code) &&
    input.title_vi.trim().length >= 2 &&
    (percent
      ? input.discount_value >= 1 && input.discount_value <= 90
      : input.discount_value >= 1000);

  return (
    <section>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="max-w-2xl text-sm text-slate-600">{t("hint")}</p>
        <Button
          leftIcon={<Plus />}
          onClick={() => setEditing({ used: 0, input: { ...EMPTY } })}
        >
          {t("add")}
        </Button>
      </div>
      {query.isError && <p className="mt-4 text-sm text-rose-700">{tc("loadError")}</p>}
      <div className="mt-4 overflow-x-auto rounded-2xl border bg-white">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t("code")}</TableHead>
              <TableHead>{t("discount")}</TableHead>
              <TableHead>{t("appliesTo")}</TableHead>
              <TableHead>{t("uses")}</TableHead>
              <TableHead>{t("status")}</TableHead>
              <TableHead>
                <span className="sr-only">{tc("edit")}</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {query.isSuccess && vouchers.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="py-8 text-center text-sm text-slate-500">
                  {t("empty")}
                </TableCell>
              </TableRow>
            )}
            {vouchers.map((voucher) => {
              const usedUp =
                voucher.max_redemptions !== null &&
                voucher.used_count >= voucher.max_redemptions;
              const state = scheduleState(voucher);
              return (
                <TableRow key={voucher.id}>
                  <TableCell>
                    <p className="font-mono text-sm font-semibold">{voucher.code}</p>
                    <p className="text-xs text-slate-500">{voucher.title_vi}</p>
                  </TableCell>
                  <TableCell className="text-sm">
                    {voucher.discount_type === "PERCENT"
                      ? `${voucher.discount_value}%`
                      : fmt.vnd(voucher.discount_value)}
                    {voucher.max_discount !== null && voucher.discount_type === "PERCENT" && (
                      <p className="text-xs text-slate-500">
                        {t("upTo", { amount: fmt.vnd(voucher.max_discount) })}
                      </p>
                    )}
                  </TableCell>
                  <TableCell className="text-sm">
                    {t(`purpose.${voucher.purpose}`)}
                    <p className="text-xs text-slate-500">
                      {[
                        voucher.plan_codes.length
                          ? voucher.plan_codes
                              .map(
                                (code) =>
                                  paidPlans.find((plan) => plan.code === code)?.name ?? code,
                              )
                              .join(", ")
                          : t("allPlans"),
                        voucher.period_months.length
                          ? t("months", { months: voucher.period_months.join(", ") })
                          : null,
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                  </TableCell>
                  <TableCell className="text-sm">
                    {voucher.used_count} / {voucher.max_redemptions ?? "∞"}
                    {!!voucher.discount_total && (
                      <p className="text-xs text-slate-500">
                        {t("discountTotal", { amount: fmt.vnd(voucher.discount_total) })}
                      </p>
                    )}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={usedUp ? "warning" : state === "LIVE" ? "success" : "default"}
                    >
                      {usedUp ? t("usedUp") : tc(`state.${state}`)}
                    </Badge>
                    {!voucher.show_on_home && (
                      <p className="mt-1 text-xs text-slate-500">{t("hidden")}</p>
                    )}
                  </TableCell>
                  <TableCell className="text-right whitespace-nowrap">
                    <Button
                      size="sm"
                      variant="ghost"
                      leftIcon={<Pencil />}
                      onClick={() =>
                        setEditing({
                          id: voucher.id,
                          used: voucher.used_count,
                          input: toInput(voucher),
                        })
                      }
                    >
                      {tc("edit")}
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      leftIcon={<Trash2 />}
                      onClick={() => setDeleting(voucher)}
                    >
                      {tc("delete")}
                    </Button>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>

      <Dialog open={editing !== null} onOpenChange={(open) => !open && setEditing(null)}>
        <DialogContent
          title={editing?.id ? t("editTitle") : t("add")}
          className="max-h-[92dvh] max-w-2xl overflow-y-auto"
        >
          {input && (
            <div className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <Input
                  label={t("code")}
                  placeholder="CHUTROMOI"
                  maxLength={24}
                  value={input.code}
                  disabled={(editing?.used ?? 0) > 0}
                  onChange={(event) =>
                    patch({
                      code: event.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ""),
                    })
                  }
                />
                <Select
                  label={t("purposeLabel")}
                  value={input.purpose}
                  onChange={(event) =>
                    patch({ purpose: event.target.value as VoucherInput["purpose"] })
                  }
                  options={PURPOSES.map((value) => ({ value, label: t(`purpose.${value}`) }))}
                />
              </div>
              <p className="-mt-2 text-xs text-slate-500">{t("codeHint")}</p>
              <LocalizedField
                label={t("titleLabel")}
                maxLength={120}
                value={{ vi: input.title_vi, en: input.title_en }}
                onChange={(value) => patch({ title_vi: value.vi ?? "", title_en: value.en })}
              />
              <LocalizedField
                label={t("descriptionLabel")}
                maxLength={300}
                value={{ vi: input.description_vi, en: input.description_en }}
                onChange={(value) =>
                  patch({ description_vi: value.vi, description_en: value.en })
                }
              />
              <div className="grid gap-3 sm:grid-cols-3">
                <Select
                  label={t("discountType")}
                  value={input.discount_type}
                  onChange={(event) =>
                    patch(
                      event.target.value === "PERCENT"
                        ? { discount_type: "PERCENT", discount_value: 10 }
                        : {
                            discount_type: "FIXED",
                            discount_value: 50000,
                            max_discount: null,
                          },
                    )
                  }
                  options={[
                    { value: "PERCENT", label: t("percent") },
                    { value: "FIXED", label: t("fixed") },
                  ]}
                />
                <FormattedNumberInput
                  label={t("discount")}
                  min={percent ? 1 : 1000}
                  max={percent ? 90 : 100_000_000}
                  step={percent ? 1 : 1000}
                  suffix={percent ? "%" : "₫"}
                  value={input.discount_value}
                  onValueChange={(value) => patch({ discount_value: value ?? 0 })}
                />
                {percent && (
                  <FormattedNumberInput
                    label={t("maxDiscount")}
                    min={1000}
                    step={1000}
                    suffix="₫"
                    value={input.max_discount ?? undefined}
                    onValueChange={(value) => patch({ max_discount: value || null })}
                  />
                )}
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                <FormattedNumberInput
                  label={t("minAmount")}
                  min={0}
                  step={1000}
                  suffix="₫"
                  value={input.min_amount}
                  onValueChange={(value) => patch({ min_amount: value ?? 0 })}
                />
                <FormattedNumberInput
                  label={t("maxRedemptions")}
                  min={1}
                  value={input.max_redemptions ?? undefined}
                  onValueChange={(value) => patch({ max_redemptions: value || null })}
                />
                <FormattedNumberInput
                  label={t("perUser")}
                  min={1}
                  max={100}
                  value={input.per_user_limit}
                  onValueChange={(value) => patch({ per_user_limit: value || 1 })}
                />
              </div>
              <fieldset>
                <legend className="text-sm font-medium text-slate-700">{t("plans")}</legend>
                <p className="text-xs text-slate-500">{t("plansHint")}</p>
                <div className="mt-2 flex flex-wrap gap-x-5 gap-y-2">
                  {paidPlans.map((plan) => (
                    <CheckboxField
                      key={plan.code}
                      label={plan.name}
                      checked={input.plan_codes.includes(plan.code)}
                      onChange={() =>
                        patch({ plan_codes: toggle(input.plan_codes, plan.code) })
                      }
                    />
                  ))}
                </div>
                <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
                  {PERIODS.map((count) => (
                    <CheckboxField
                      key={count}
                      label={t("period", { count })}
                      checked={input.period_months.includes(count)}
                      onChange={() =>
                        patch({ period_months: toggle(input.period_months, count) })
                      }
                    />
                  ))}
                </div>
              </fieldset>
              <ScheduleFields
                startsAt={input.starts_at}
                endsAt={input.ends_at}
                onChange={patch}
              />
              <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
                <div className="w-44">
                  <FormattedNumberInput
                    label={tc("orderLabel")}
                    min={0}
                    max={1000}
                    value={input.sort_order}
                    onValueChange={(value) => patch({ sort_order: value ?? 0 })}
                  />
                </div>
                <CheckboxField
                  label={tc("active")}
                  checked={input.is_active}
                  onChange={(is_active) => patch({ is_active })}
                />
                <CheckboxField
                  label={t("showOnHome")}
                  checked={input.show_on_home}
                  onChange={(show_on_home) => patch({ show_on_home })}
                />
              </div>
              <p className="rounded-xl bg-slate-50 p-3 text-xs leading-5 text-slate-600">
                {t("rule")}
              </p>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditing(null)}>
              {tc("cancel")}
            </Button>
            <Button loading={save.isPending} disabled={!valid} onClick={() => save.mutate()}>
              {tc("save")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={deleting !== null}
        onOpenChange={(open) => !open && setDeleting(null)}
        variant="delete"
        title={t("deleteTitle")}
        description={t("deleteBody", { code: deleting?.code ?? "" })}
        isLoading={remove.isPending}
        onConfirm={() => remove.mutate()}
      />
    </section>
  );
}
