"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowDown, ArrowUp, ExternalLink, Pencil, Plus, Sparkles } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { FormattedNumberInput } from "@/components/ui/formatted-number-input";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { bankName } from "@/lib/banks";
import { cn } from "@/lib/utils";
import { toast } from "@/lib/utils/toast";
import { useFormat } from "@/lib/i18n/use-format";
import {
  getPlatformPayments,
  createServicePlan,
  deleteServicePlan,
  getServicePlans,
  refundPlatformPayment,
  reorderServicePlans,
  updateServicePlan,
  type PlatformPaymentStatus,
  type ServicePlan,
} from "@/lib/api/owner-applications";

const STATUSES: Array<PlatformPaymentStatus | ""> = [
  "",
  "PAID",
  "PENDING",
  "REFUND_REQUIRED",
  "REFUNDED",
];

/** Admin: HeyRoom plans (prices, room limits) and every fee owners paid to HeyRoom. */
export default function ServicePlansPage() {
  const t = useTranslations("billing.platform");
  const fmt = useFormat();
  const queryClient = useQueryClient();
  const [status, setStatus] = useState<PlatformPaymentStatus | "">("");
  const [editing, setEditing] = useState<(ServicePlan & { isNew?: boolean }) | null>(null);
  const [refunding, setRefunding] = useState<string | null>(null);
  const [refundNote, setRefundNote] = useState("");
  const plans = useQuery({
    queryKey: ["/api/v1/service-plans", "admin"],
    queryFn: () => getServicePlans(true),
  });
  const planRows = plans.data?.data ?? [];
  const reorder = useMutation({
    mutationFn: (codes: string[]) => reorderServicePlans(codes),
    onSuccess: () =>
      void queryClient.invalidateQueries({ queryKey: ["/api/v1/service-plans"] }),
    onError: (error) => toast.apiError(error, t("planError")),
  });
  const remove = useMutation({
    mutationFn: (code: string) => deleteServicePlan(code),
    onSuccess: async () => {
      toast.success(t("planDeleted"));
      setEditing(null);
      await queryClient.invalidateQueries({ queryKey: ["/api/v1/service-plans"] });
    },
    onError: (error) => toast.apiError(error, t("planError")),
  });
  const move = (index: number, delta: number) => {
    const codes = planRows.map((plan) => plan.code);
    const [code] = codes.splice(index, 1);
    codes.splice(index + delta, 0, code!);
    reorder.mutate(codes);
  };
  const ledger = useQuery({
    queryKey: ["/api/v1/platform-payments", status],
    queryFn: () =>
      getPlatformPayments({ page: 1, pageSize: 100, ...(status ? { status } : {}) }),
  });
  const save = useMutation({
    mutationFn: (plan: ServicePlan & { isNew?: boolean }) => {
      const body = {
        name: plan.name.trim(),
        description: plan.description,
        room_limit: plan.room_limit,
        monthly_price: plan.monthly_price,
        features: plan.features,
        is_active: plan.is_active,
        tagline: plan.tagline?.trim() || null,
        badge: plan.badge?.trim() || null,
        is_featured: Boolean(plan.is_featured),
        cta_label: plan.cta_label?.trim() || null,
      };
      return plan.isNew
        ? createServicePlan({ ...body, code: plan.code.trim().toUpperCase() })
        : updateServicePlan(plan.code, body);
    },
    onSuccess: async () => {
      toast.success(t("planSaved"));
      setEditing(null);
      await queryClient.invalidateQueries({ queryKey: ["/api/v1/service-plans"] });
    },
    onError: (error) => toast.apiError(error, t("planError")),
  });
  const refund = useMutation({
    mutationFn: () => refundPlatformPayment(refunding!, refundNote.trim()),
    onSuccess: async () => {
      toast.success(t("refunded"));
      setRefunding(null);
      setRefundNote("");
      await queryClient.invalidateQueries({ queryKey: ["/api/v1/platform-payments"] });
    },
    onError: (error) => toast.apiError(error, t("refundError")),
  });
  const data = ledger.data?.data;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={t("title")} description={t("description")} />

      <section className="grid gap-4 sm:grid-cols-3">
        {[
          [t("monthTotal"), fmt.vnd(data?.summary.month_total ?? 0)],
          [t("paidTotal"), fmt.vnd(data?.summary.paid_total ?? 0)],
          [t("refundDue"), String(data?.summary.refund_due ?? 0)],
        ].map(([label, value]) => (
          <div key={label} className="rounded-2xl border bg-white p-5">
            <p className="text-sm text-slate-500">{label}</p>
            <p className="mt-2 text-2xl font-semibold text-slate-900">{value}</p>
          </div>
        ))}
      </section>
      <p className="-mt-2 text-xs text-slate-500">
        {data?.payee
          ? t("payee", {
              bank: bankName(data.payee.bank_bin) || data.payee.bank_code,
              account: data.payee.account_number,
              name: data.payee.account_name,
            })
          : t("noPayee")}
      </p>

      <section className="rounded-2xl border bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b px-5 py-4">
          <div>
            <h2 className="text-lg font-semibold">{t("plans")}</h2>
            <p className="text-xs text-slate-500">{t("plansHint")}</p>
          </div>
          <div className="flex gap-2">
            <Link
              href="/pricing"
              target="_blank"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              <ExternalLink className="size-4" aria-hidden /> {t("viewPricing")}
            </Link>
            <Button
              size="sm"
              leftIcon={<Plus className="size-4" />}
              onClick={() =>
                setEditing({
                  code: "",
                  name: "",
                  description: null,
                  room_limit: 100,
                  monthly_price: 0,
                  features: [],
                  sort_order: 0,
                  is_active: true,
                  tagline: "",
                  badge: "",
                  is_featured: false,
                  cta_label: "",
                  isNew: true,
                })
              }
            >
              {t("addPlan")}
            </Button>
          </div>
        </div>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("colPlan")}</TableHead>
                <TableHead>{t("colRooms")}</TableHead>
                <TableHead>{t("colPrice")}</TableHead>
                <TableHead>{t("colStatus")}</TableHead>
                <TableHead />
              </TableRow>
            </TableHeader>
            <TableBody>
              {planRows.map((plan, index) => (
                <TableRow key={plan.code} className={cn(!plan.is_active && "opacity-60")}>
                  <TableCell>
                    <p className="flex items-center gap-2 font-medium">
                      {plan.name}
                      {plan.badge && (
                        <span
                          className={cn(
                            "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold",
                            plan.is_featured
                              ? "bg-[#123b70] text-white"
                              : "bg-slate-100 text-slate-600",
                          )}
                        >
                          {plan.is_featured && <Sparkles className="size-3" aria-hidden />}
                          {plan.badge}
                        </span>
                      )}
                    </p>
                    <p className="font-mono text-xs text-slate-500">
                      {plan.code}
                      {plan.tagline ? ` · ${plan.tagline}` : ""}
                    </p>
                  </TableCell>
                  <TableCell>{plan.room_limit}</TableCell>
                  <TableCell>
                    {plan.monthly_price
                      ? `${fmt.vnd(plan.monthly_price)}${t("perMonth")}`
                      : t("free")}
                  </TableCell>
                  <TableCell>
                    <Badge variant={plan.is_active ? "success" : "default"}>
                      {plan.is_active ? t("active") : t("inactive")}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right whitespace-nowrap">
                    <Button
                      size="sm"
                      variant="ghost"
                      disabled={index === 0 || reorder.isPending}
                      onClick={() => move(index, -1)}
                      aria-label={t("moveUp")}
                    >
                      <ArrowUp className="size-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      disabled={index === planRows.length - 1 || reorder.isPending}
                      onClick={() => move(index, 1)}
                      aria-label={t("moveDown")}
                    >
                      <ArrowDown className="size-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      leftIcon={<Pencil />}
                      onClick={() => setEditing(plan)}
                    >
                      {t("edit")}
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </section>

      <section className="rounded-2xl border bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b px-5 py-4">
          <h2 className="text-lg font-semibold">{t("payments")}</h2>
          <div className="flex flex-wrap gap-2">
            {STATUSES.map((key) => (
              <button
                key={key || "all"}
                type="button"
                onClick={() => setStatus(key)}
                className={cn(
                  "rounded-full px-3 py-1 text-sm",
                  status === key
                    ? "bg-[#123b70] text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200",
                )}
              >
                {key ? t(`status.${key}`) : t("all")}
              </button>
            ))}
          </div>
        </div>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("colTime")}</TableHead>
                <TableHead>{t("colOwner")}</TableHead>
                <TableHead>{t("colPlan")}</TableHead>
                <TableHead>{t("colAmount")}</TableHead>
                <TableHead>{t("colCode")}</TableHead>
                <TableHead>{t("colStatus")}</TableHead>
                <TableHead />
              </TableRow>
            </TableHeader>
            <TableBody>
              {(data?.rows ?? []).length === 0 && (
                <TableRow>
                  <TableCell colSpan={7} className="py-8 text-center text-sm text-slate-500">
                    {t("empty")}
                  </TableCell>
                </TableRow>
              )}
              {(data?.rows ?? []).map((row) => (
                <TableRow key={row.id}>
                  <TableCell className="text-sm">
                    {fmt.dateTime(row.paid_at ?? row.created_at)}
                  </TableCell>
                  <TableCell>
                    <p className="text-sm font-medium">{row.owner_name || "—"}</p>
                    <p className="text-xs text-slate-500">{row.owner_email}</p>
                  </TableCell>
                  <TableCell className="text-sm">
                    {row.plan_code} · {t("months", { count: row.period_months })} ·{" "}
                    {t(`purpose.${row.purpose}`)}
                  </TableCell>
                  <TableCell className="text-sm font-medium">
                    {fmt.vnd(row.paid_amount ?? row.amount)}
                  </TableCell>
                  <TableCell>
                    <p className="font-mono text-xs">{row.code}</p>
                    {row.receipt_number && (
                      <p className="font-mono text-xs text-slate-500">{row.receipt_number}</p>
                    )}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        row.status === "PAID"
                          ? "success"
                          : row.status === "REFUND_REQUIRED"
                            ? "danger"
                            : "default"
                      }
                    >
                      {t(`status.${row.status}`)}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    {row.status === "REFUND_REQUIRED" && (
                      <Button size="sm" variant="outline" onClick={() => setRefunding(row.id)}>
                        {t("markRefunded")}
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </section>

      <Dialog open={editing !== null} onOpenChange={(open) => !open && setEditing(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {editing?.isNew ? t("addPlan") : t("editTitle", { name: editing?.name ?? "" })}
            </DialogTitle>
          </DialogHeader>
          {editing && (
            <div className="max-h-[70vh] space-y-4 overflow-y-auto pr-1">
              <div className="grid grid-cols-2 gap-4">
                {editing.isNew && (
                  <Input
                    label={t("code")}
                    value={editing.code}
                    placeholder="VIP"
                    onChange={(event) =>
                      setEditing({
                        ...editing,
                        code: event.target.value.toUpperCase().replace(/[^A-Z0-9_]/g, ""),
                      })
                    }
                  />
                )}
                <Input
                  label={t("name")}
                  value={editing.name}
                  onChange={(event) => setEditing({ ...editing, name: event.target.value })}
                />
              </div>
              <Input
                label={t("tagline")}
                value={editing.tagline ?? ""}
                maxLength={120}
                placeholder={t("taglinePlaceholder")}
                onChange={(event) => setEditing({ ...editing, tagline: event.target.value })}
              />
              <div className="grid grid-cols-2 gap-4">
                <FormattedNumberInput
                  label={t("colRooms")}
                  min={1}
                  value={editing.room_limit}
                  onValueChange={(value) => setEditing({ ...editing, room_limit: value ?? 1 })}
                />
                <FormattedNumberInput
                  label={t("colPrice")}
                  min={0}
                  step={1000}
                  suffix="₫"
                  disabled={editing.code === "FREE"}
                  value={editing.monthly_price}
                  onValueChange={(value) =>
                    setEditing({ ...editing, monthly_price: value ?? 0 })
                  }
                />
              </div>
              <label className="block space-y-1.5 text-sm font-medium text-slate-700">
                {t("features")}
                <Textarea
                  rows={4}
                  value={editing.features.join("\n")}
                  onChange={(event) =>
                    setEditing({
                      ...editing,
                      features: event.target.value
                        .split("\n")
                        .map((line) => line.trim())
                        .filter(Boolean),
                    })
                  }
                />
              </label>
              <div className="grid grid-cols-2 gap-4">
                <Input
                  label={t("badge")}
                  value={editing.badge ?? ""}
                  maxLength={30}
                  placeholder={t("badgePlaceholder")}
                  onChange={(event) => setEditing({ ...editing, badge: event.target.value })}
                />
                <Input
                  label={t("ctaLabel")}
                  value={editing.cta_label ?? ""}
                  maxLength={40}
                  placeholder={t("ctaPlaceholder")}
                  onChange={(event) =>
                    setEditing({ ...editing, cta_label: event.target.value })
                  }
                />
              </div>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  className="size-4 accent-[#123b70]"
                  checked={Boolean(editing.is_featured)}
                  onChange={(event) =>
                    setEditing({ ...editing, is_featured: event.target.checked })
                  }
                />
                {t("featuredCheckbox")}
              </label>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  className="size-4 accent-[#123b70]"
                  checked={editing.is_active}
                  disabled={editing.code === "FREE"}
                  onChange={(event) =>
                    setEditing({ ...editing, is_active: event.target.checked })
                  }
                />
                {t("activeCheckbox")}
              </label>
              <p className="text-xs text-slate-500">{t("priceNote")}</p>
            </div>
          )}
          <DialogFooter>
            {editing && !editing.isNew && editing.code !== "FREE" && (
              <Button
                variant="ghost"
                className="mr-auto text-rose-600"
                loading={remove.isPending}
                onClick={() =>
                  window.confirm(t("deleteConfirm", { name: editing.name })) &&
                  remove.mutate(editing.code)
                }
              >
                {t("deletePlan")}
              </Button>
            )}
            <Button variant="outline" onClick={() => setEditing(null)}>
              {t("cancel")}
            </Button>
            <Button
              loading={save.isPending}
              disabled={
                !editing ||
                editing.name.trim().length < 2 ||
                (editing.isNew && !/^[A-Z][A-Z0-9_]{1,31}$/.test(editing.code))
              }
              onClick={() => editing && save.mutate(editing)}
            >
              {t("save")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={refunding !== null} onOpenChange={(open) => !open && setRefunding(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{t("markRefunded")}</DialogTitle>
          </DialogHeader>
          <Textarea
            rows={3}
            value={refundNote}
            onChange={(event) => setRefundNote(event.target.value)}
            placeholder={t("refundPlaceholder")}
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setRefunding(null)}>
              {t("cancel")}
            </Button>
            <Button
              loading={refund.isPending}
              disabled={refundNote.trim().length < 5}
              onClick={() => refund.mutate()}
            >
              {t("confirmRefund")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
