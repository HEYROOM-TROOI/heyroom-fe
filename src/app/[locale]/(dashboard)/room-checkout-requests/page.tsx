"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { DoorOpen, Plus } from "lucide-react";
import { useGetContracts } from "@/api/endpoints/contracts";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Link, useRouter } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { toast } from "@/lib/utils/toast";
import { useFormat } from "@/lib/i18n/use-format";
import { useAuthStore } from "@/lib/stores/auth.store";
import {
  CHECKOUT_STATUS_VARIANT,
  checkoutKeys,
  createCheckout,
  useCheckoutList,
} from "@/lib/api/checkout";

const TABS = ["OPEN", "COMPLETED", ""] as const;

/** Move-outs: tenants announce one, owners follow each from request to deposit refund. */
export default function RoomCheckoutRequestsPage() {
  const t = useTranslations("contracts.checkout");
  const fmt = useFormat();
  const user = useAuthStore((state) => state.user);
  const role = user?.primaryRole ?? user?.role;
  const [tab, setTab] = useState<(typeof TABS)[number]>("OPEN");
  const [creating, setCreating] = useState(false);
  const list = useCheckoutList(tab ? { status: tab } : {});
  const rows = list.data?.data?.rows ?? [];
  const canStart = role === "tenant" || role === "owner";

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t("title")}
        description={role === "tenant" ? t("descriptionTenant") : t("description")}
        actions={
          canStart ? (
            <Button
              data-rumi="checkout-start"
              leftIcon={<Plus />}
              onClick={() => setCreating(true)}
            >
              {role === "tenant" ? t("startTenant") : t("startOwner")}
            </Button>
          ) : undefined
        }
      />
      <div className="flex flex-wrap gap-2" role="tablist">
        {TABS.map((key) => (
          <button
            key={key || "all"}
            type="button"
            role="tab"
            aria-selected={tab === key}
            onClick={() => setTab(key)}
            className={cn(
              "rounded-full px-4 py-1.5 text-sm font-medium",
              tab === key
                ? "bg-[#123b70] text-white"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200",
            )}
          >
            {t(`tabs.${key || "ALL"}`)}
          </button>
        ))}
      </div>
      {list.isLoading ? (
        <div className="h-40 animate-pulse rounded-2xl bg-slate-100" />
      ) : rows.length === 0 ? (
        <div className="flex flex-col items-center rounded-2xl border border-dashed bg-white px-6 py-14 text-center">
          <DoorOpen className="size-10 text-slate-300" aria-hidden />
          <p className="mt-3 font-semibold text-slate-800">{t("emptyTitle")}</p>
          <p className="mt-1 max-w-md text-sm text-slate-500">
            {role === "tenant" ? t("emptyTenant") : t("emptyOwner")}
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
          {rows.map((row) => (
            <Link
              key={row.id}
              href={`/room-checkout-requests/${row.id}`}
              className="group rounded-2xl border bg-white p-5 shadow-sm transition-shadow hover:shadow-md"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate font-semibold text-slate-900">{row.resident_name}</p>
                  <p className="truncate text-sm text-slate-500">
                    {row.room_name} · {row.property_name}
                  </p>
                </div>
                <Badge variant={CHECKOUT_STATUS_VARIANT[row.status]}>
                  {t(`statuses.${row.status}`)}
                </Badge>
              </div>
              <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
                <div>
                  <dt className="text-xs text-slate-500">{t("moveOutDate")}</dt>
                  <dd className="font-medium text-slate-800">
                    {fmt.date(row.requested_move_out_date)}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">{t("notice")}</dt>
                  <dd
                    className={cn(
                      "font-medium",
                      row.short_notice ? "text-amber-700" : "text-slate-800",
                    )}
                  >
                    {t("noticeDays", { count: row.notice_days })}
                  </dd>
                </div>
                {row.deposit_refund_amount != null && (
                  <div>
                    <dt className="text-xs text-slate-500">{t("refund")}</dt>
                    <dd className="font-medium text-slate-800">
                      {fmt.vnd(row.deposit_refund_amount)}
                    </dd>
                  </div>
                )}
                {row.initiated_by_role === "OWNER" && (
                  <div>
                    <dt className="text-xs text-slate-500">{t("initiator")}</dt>
                    <dd className="font-medium text-slate-800">{t("byOwner")}</dd>
                  </div>
                )}
              </dl>
            </Link>
          ))}
        </div>
      )}
      {creating && (
        <StartDialog
          role={role === "tenant" ? "tenant" : "owner"}
          onClose={() => setCreating(false)}
        />
      )}
    </div>
  );
}

function StartDialog({ role, onClose }: { role: "tenant" | "owner"; onClose: () => void }) {
  const t = useTranslations("contracts.checkout");
  const router = useRouter();
  const queryClient = useQueryClient();
  const contracts = useGetContracts(
    { page: 1, pageSize: 100 },
    { query: { staleTime: 60_000 } },
  );
  const active = (contracts.data?.data?.rows ?? []).filter((row) =>
    ["ACTIVE", "ENDING_SOON"].includes(String(row.status)),
  );
  const [contractId, setContractId] = useState("");
  const [date, setDate] = useState("");
  const [reason, setReason] = useState("");
  const chosen =
    active.find((row) => row.id === contractId) ??
    (active.length === 1 ? active[0] : undefined);
  const [today] = useState(() =>
    new Date(Date.now() + 7 * 3600_000).toISOString().slice(0, 10),
  );
  const noticeDays = date
    ? Math.round((Date.parse(date) - Date.parse(today)) / 86_400_000)
    : null;
  const create = useMutation({
    mutationFn: () =>
      createCheckout({
        contract_id: chosen!.id,
        requested_move_out_date: date,
        reason: reason.trim() || null,
      }),
    onSuccess: async (response) => {
      await queryClient.invalidateQueries({ queryKey: checkoutKeys.list });
      toast.success(t("startedToast"));
      onClose();
      if (response.data) router.push(`/room-checkout-requests/${response.data.id}`);
    },
    onError: (error) => toast.apiError(error, t("startError")),
  });
  const valid = chosen && date >= today && (role === "tenant" || reason.trim().length >= 5);
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>{role === "tenant" ? t("startTenant") : t("startOwner")}</DialogTitle>
          <DialogDescription>
            {role === "tenant" ? t("startTenantHint") : t("startOwnerHint")}
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          {active.length === 0 && !contracts.isLoading ? (
            <p className="rounded-xl bg-slate-50 p-3 text-sm text-slate-600">
              {t("noActiveContract")}
            </p>
          ) : (
            <Select
              label={t("contract")}
              options={active.map((row) => ({
                value: row.id,
                label: `${row.contract_number ?? ""} · ${row.start_date ?? ""} → ${row.end_date ?? "…"}`,
              }))}
              value={chosen?.id ?? ""}
              onValueChange={setContractId}
              placeholder={t("contractPlaceholder")}
            />
          )}
          <div data-rumi="checkout-date">
            <Input
              label={t("moveOutDate")}
              type="date"
              min={today}
              max={chosen?.end_date ?? undefined}
              value={date}
              onChange={(event) => setDate(event.target.value)}
            />
          </div>
          {noticeDays !== null && noticeDays >= 0 && noticeDays < 30 && (
            <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-900">
              {role === "tenant"
                ? t("shortNoticeTenant", { days: noticeDays })
                : t("shortNoticeOwner", { days: noticeDays })}
            </p>
          )}
          <label className="block space-y-1.5 text-sm font-medium text-slate-700">
            {role === "tenant" ? t("reasonOptional") : t("reasonRequired")}
            <Textarea
              rows={3}
              maxLength={1000}
              value={reason}
              onChange={(event) => setReason(event.target.value)}
            />
          </label>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            {t("cancel")}
          </Button>
          <Button
            data-rumi="checkout-send"
            loading={create.isPending}
            disabled={!valid}
            onClick={() => create.mutate()}
          >
            {t("send")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
