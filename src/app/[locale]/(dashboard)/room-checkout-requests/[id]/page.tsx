"use client";

import { use, useState } from "react";
import { useTranslations } from "next-intl";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  Camera,
  Check,
  DoorOpen,
  Download,
  ImagePlus,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { uploadMultipleFiles } from "@/api/endpoints/files";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FormattedNumberInput } from "@/components/ui/formatted-number-input";
import { Input } from "@/components/ui/input";
import { SearchableSelect } from "@/components/ui/searchable-select";
import { Textarea } from "@/components/ui/textarea";
import { RentalStepper } from "@/components/rentals/RentalStepper";
import { Link } from "@/i18n/navigation";
import { bankName, VN_BANKS } from "@/lib/banks";
import { cn } from "@/lib/utils";
import { getFileUrl } from "@/lib/utils/file-url";
import { toast } from "@/lib/utils/toast";
import { useFormat } from "@/lib/i18n/use-format";
import type { RentalStepState } from "@/lib/api/rentals";
import {
  CHECKOUT_STATUS_VARIANT,
  checkoutKeys,
  transitionCheckout,
  useCheckout,
  type CheckoutAction,
  type CheckoutDetail,
  type Deduction,
  type DeductionType,
  type HandoverItem,
} from "@/lib/api/checkout";

type StepKey = "REQUEST" | "HANDOVER" | "STATEMENT" | "REFUND" | "DONE";
const AFTER_HANDOVER = [
  "HANDED_OVER",
  "STATEMENT_SENT",
  "DISPUTED",
  "REFUND_DUE",
  "REFUND_SENT",
  "COMPLETED",
];

function stepsOf(row: CheckoutDetail): { key: StepKey; state: RentalStepState }[] {
  const owner = row.viewer === "owner";
  const tenant = row.viewer === "tenant";
  const s = row.status;
  const settled = ["REFUND_DUE", "REFUND_SENT", "COMPLETED"].includes(s);
  const act = (mine: boolean): RentalStepState => (mine ? "current" : "waiting");
  return [
    { key: "REQUEST", state: s === "PENDING" ? act(owner) : "done" },
    {
      key: "HANDOVER",
      state: AFTER_HANDOVER.includes(s) ? "done" : s === "ACCEPTED" ? act(owner) : "upcoming",
    },
    {
      key: "STATEMENT",
      state: settled
        ? "done"
        : s === "STATEMENT_SENT"
          ? act(tenant)
          : ["HANDED_OVER", "DISPUTED"].includes(s)
            ? act(owner)
            : "upcoming",
    },
    {
      key: "REFUND",
      state:
        s === "COMPLETED"
          ? "done"
          : s === "REFUND_DUE"
            ? act(owner || (tenant && !row.refund_account_number))
            : s === "REFUND_SENT"
              ? act(tenant)
              : "upcoming",
    },
    { key: "DONE", state: s === "COMPLETED" ? "done" : "upcoming" },
  ];
}

export default function CheckoutDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const t = useTranslations("contracts.checkout");
  const fmt = useFormat();
  const query = useCheckout(id);
  const row = query.data?.data;
  const [picked, setPicked] = useState<StepKey | null>(null);
  if (query.isLoading) return <div className="h-64 animate-pulse rounded-2xl bg-slate-100" />;
  if (!row) return <p className="p-10 text-center text-rose-600">{t("loadError")}</p>;
  const closed = row.status === "REJECTED" || row.status === "CANCELLED";
  const steps = stepsOf(row);
  const active =
    steps.find((step) => step.state === "current" || step.state === "waiting")?.key ?? "DONE";
  const selected =
    picked && steps.some((step) => step.key === picked && step.state !== "upcoming")
      ? picked
      : active;

  return (
    <div className="mx-auto flex w-full max-w-[1360px] flex-col gap-6">
      <Link
        href="/room-checkout-requests"
        className="inline-flex w-fit items-center gap-2 text-sm font-medium text-slate-600 hover:text-[#b85e15]"
      >
        <ArrowLeft className="size-4" /> {t("backToList")}
      </Link>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          {row.room_name} · {row.property_name}
        </h1>
        <span className="text-sm text-slate-500">
          {t("residentLine", { name: row.resident_name ?? "" })}
        </span>
        <Badge variant={CHECKOUT_STATUS_VARIANT[row.status]} className="ml-auto">
          {t(`statuses.${row.status}`)}
        </Badge>
      </div>
      <dl className="grid gap-3 rounded-2xl bg-white p-4 text-sm shadow-sm sm:grid-cols-4">
        {[
          [t("contract"), row.contract_number ?? "—"],
          [t("moveOutDate"), fmt.date(row.requested_move_out_date)],
          [
            t("notice"),
            `${t("noticeDays", { count: row.notice_days })}${row.short_notice ? ` · ${t("shortNotice")}` : ""}${row.early_termination ? ` · ${t("early")}` : ""}`,
          ],
          [t("depositHeld"), fmt.vnd(row.deposit_held)],
        ].map(([label, value]) => (
          <div key={label}>
            <dt className="text-xs text-slate-500">{label}</dt>
            <dd className="font-medium text-slate-800">{value}</dd>
          </div>
        ))}
        {row.reason && (
          <div className="sm:col-span-4">
            <dt className="text-xs text-slate-500">
              {row.initiated_by_role === "OWNER" ? t("ownerReason") : t("tenantReason")}
            </dt>
            <dd className="text-slate-800">{row.reason}</dd>
          </div>
        )}
      </dl>

      {closed ? (
        <div className="rounded-2xl border bg-white p-6">
          <p className="font-semibold text-slate-900">{t(`statuses.${row.status}`)}</p>
          {row.review_note && <p className="mt-1 text-sm text-slate-600">{row.review_note}</p>}
        </div>
      ) : (
        <>
          <RentalStepper<StepKey>
            steps={steps}
            selected={selected}
            onSelect={setPicked}
            label={(key) => t(`steps.${key}`)}
          />
          <section
            key={selected}
            className="animate-in fade-in slide-in-from-bottom-2 rounded-2xl border bg-white p-5 shadow-sm duration-300 motion-reduce:animate-none sm:p-7"
          >
            {selected === "REQUEST" && <RequestPanel row={row} />}
            {selected === "HANDOVER" && <HandoverPanel row={row} />}
            {selected === "STATEMENT" && <StatementPanel row={row} />}
            {selected === "REFUND" && <RefundPanel row={row} />}
            {selected === "DONE" && <DonePanel row={row} />}
          </section>
        </>
      )}
    </div>
  );
}

function useAct(id: string, successKey: string) {
  const t = useTranslations("contracts.checkout");
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: CheckoutAction) => transitionCheckout(id, body),
    onSuccess: async (response) => {
      if (response.data) queryClient.setQueryData(checkoutKeys.detail(id), response);
      await queryClient.invalidateQueries({ queryKey: checkoutKeys.list });
      toast.success(t(successKey));
    },
    onError: (error) => toast.apiError(error, t("actionError")),
  });
}

function Heading({ title, body }: { title: string; body?: string }) {
  return (
    <header>
      <h2 className="text-lg font-semibold text-slate-900">{title}</h2>
      {body && <p className="mt-1 max-w-3xl text-sm leading-6 text-slate-600">{body}</p>}
    </header>
  );
}

function RequestPanel({ row }: { row: CheckoutDetail }) {
  const t = useTranslations("contracts.checkout");
  const [note, setNote] = useState("");
  const act = useAct(row.id, "savedToast");
  if (row.status !== "PENDING")
    return (
      <Heading
        title={t("request.doneTitle")}
        body={
          row.initiated_by_role === "OWNER"
            ? t("request.byOwnerBody")
            : t("request.acceptedBody")
        }
      />
    );
  if (row.viewer === "owner") {
    return (
      <div className="space-y-4">
        <Heading
          title={t("request.ownerTitle")}
          body={
            row.short_notice
              ? t("request.shortNoticeHint", { days: row.notice_days })
              : t("request.ownerBody")
          }
        />
        <Textarea
          rows={3}
          value={note}
          onChange={(event) => setNote(event.target.value)}
          placeholder={t("request.notePlaceholder")}
        />
        <div className="flex flex-wrap justify-end gap-2">
          <Button
            variant="outline"
            leftIcon={<X className="size-4" />}
            loading={act.isPending}
            onClick={() =>
              note.trim().length >= 5
                ? act.mutate({ action: "REJECT", note: note.trim() })
                : toast.error(t("request.rejectNeedsNote"))
            }
          >
            {t("request.reject")}
          </Button>
          <Button
            leftIcon={<Check className="size-4" />}
            loading={act.isPending}
            onClick={() =>
              act.mutate({ action: "ACCEPT", ...(note.trim() ? { note: note.trim() } : {}) })
            }
          >
            {t("request.accept")}
          </Button>
        </div>
      </div>
    );
  }
  return (
    <div className="space-y-4">
      <Heading title={t("request.waitingTitle")} body={t("request.waitingBody")} />
      {row.viewer === "tenant" && (
        <Button
          variant="outline"
          loading={act.isPending}
          onClick={() => act.mutate({ action: "CANCEL" })}
        >
          {t("request.withdraw")}
        </Button>
      )}
    </div>
  );
}

function PhotoPicker({
  value,
  onChange,
  label,
}: {
  value: string[];
  onChange: (ids: string[]) => void;
  label: string;
}) {
  const t = useTranslations("contracts.checkout");
  const [uploading, setUploading] = useState(false);
  return (
    <div className="flex flex-wrap items-center gap-2">
      {value.map((fileId) => (
        <span key={fileId} className="relative">
          {/* eslint-disable-next-line @next/next/no-img-element -- private file served by our API */}
          <img
            src={getFileUrl(fileId)}
            alt=""
            className="size-16 rounded-lg border object-cover"
          />
          <button
            type="button"
            aria-label={t("removePhoto")}
            onClick={() => onChange(value.filter((id) => id !== fileId))}
            className="absolute -top-1.5 -right-1.5 grid size-5 place-items-center rounded-full bg-slate-900 text-white"
          >
            <X className="size-3" />
          </button>
        </span>
      ))}
      <label
        className={cn(
          "inline-flex h-16 cursor-pointer items-center gap-2 rounded-lg border border-dashed px-3 text-xs font-medium text-slate-600 hover:border-[#123b70]/50",
          uploading && "opacity-60",
        )}
      >
        <ImagePlus className="size-4" aria-hidden /> {uploading ? t("uploading") : label}
        <input
          type="file"
          accept="image/*"
          multiple
          className="sr-only"
          disabled={uploading}
          onChange={async (event) => {
            const files = [...(event.target.files ?? [])];
            event.target.value = "";
            if (!files.length) return;
            setUploading(true);
            try {
              const uploaded = await uploadMultipleFiles({ files, title: label });
              onChange([
                ...value,
                ...((uploaded.data ?? []).map((file) => file.id).filter(Boolean) as string[]),
              ]);
            } catch (error) {
              toast.apiError(error, t("uploadError"));
            } finally {
              setUploading(false);
            }
          }}
        />
      </label>
    </div>
  );
}

function Photos({ ids }: { ids?: string[] }) {
  if (!ids?.length) return null;
  return (
    <div className="mt-2 flex flex-wrap gap-2">
      {ids.map((fileId) => (
        <a key={fileId} href={getFileUrl(fileId)} target="_blank" rel="noreferrer">
          {/* eslint-disable-next-line @next/next/no-img-element -- private file served by our API */}
          <img
            src={getFileUrl(fileId)}
            alt=""
            className="size-16 rounded-lg border object-cover hover:opacity-90"
          />
        </a>
      ))}
    </div>
  );
}

const DEFAULT_ITEMS: HandoverItem[] = [
  "Chìa khoá phòng",
  "Cửa, khoá, cửa sổ",
  "Tường, sàn, trần",
  "Điện, đèn, quạt",
  "Nhà vệ sinh, vòi nước",
].map((name) => ({ name, condition: "OK" }));

function HandoverPanel({ row }: { row: CheckoutDetail }) {
  const t = useTranslations("contracts.checkout");
  const fmt = useFormat();
  const [today] = useState(() =>
    new Date(Date.now() + 7 * 3600_000).toISOString().slice(0, 10),
  );
  const [date, setDate] = useState(
    today < row.requested_move_out_date ? today : row.requested_move_out_date,
  );
  const [items, setItems] = useState<HandoverItem[]>(DEFAULT_ITEMS);
  const [photos, setPhotos] = useState<string[]>([]);
  const [electricity, setElectricity] = useState<number | undefined>();
  const [water, setWater] = useState<number | undefined>();
  const [keys, setKeys] = useState(true);
  const [note, setNote] = useState("");
  const act = useAct(row.id, "handoverToast");
  const patch = (index: number, value: Partial<HandoverItem>) =>
    setItems((current) =>
      current.map((item, i) => (i === index ? { ...item, ...value } : item)),
    );

  if (row.handover) {
    return (
      <div className="space-y-4">
        <Heading
          title={t("handover.doneTitle", { date: fmt.date(row.handover_date) })}
          body={row.handover_note ?? undefined}
        />
        <ul className="divide-y rounded-xl border">
          {row.handover.items.map((item, index) => (
            <li key={index} className="p-3 text-sm">
              <div className="flex items-center justify-between gap-3">
                <span className="font-medium text-slate-800">{item.name}</span>
                <Badge variant={item.condition === "OK" ? "success" : "danger"}>
                  {t(`handover.conditions.${item.condition}`)}
                </Badge>
              </div>
              {item.note && <p className="mt-1 text-slate-600">{item.note}</p>}
              <Photos ids={item.photo_ids} />
            </li>
          ))}
        </ul>
        <div className="grid gap-3 text-sm sm:grid-cols-3">
          <p>
            <span className="text-slate-500">{t("handover.electricity")}: </span>
            {row.handover.meters.electricity ?? "—"}
          </p>
          <p>
            <span className="text-slate-500">{t("handover.water")}: </span>
            {row.handover.meters.water ?? "—"}
          </p>
          <p>
            <span className="text-slate-500">{t("handover.keys")}: </span>
            {row.handover.keys_returned ? t("yes") : t("no")}
          </p>
        </div>
        <Photos ids={row.handover.photo_ids} />
      </div>
    );
  }
  if (row.viewer !== "owner")
    return (
      <Heading
        title={t("handover.waitingTitle")}
        body={t("handover.waitingBody", { date: fmt.date(row.requested_move_out_date) })}
      />
    );
  return (
    <div className="space-y-5">
      <Heading title={t("handover.ownerTitle")} body={t("handover.ownerBody")} />
      <div className="grid gap-4 sm:grid-cols-3">
        <Input
          label={t("handover.date")}
          type="date"
          max={today}
          value={date}
          onChange={(event) => setDate(event.target.value)}
        />
        <FormattedNumberInput
          label={t("handover.electricity")}
          min={0}
          value={electricity}
          onValueChange={(value) => setElectricity(value ?? undefined)}
          placeholder={
            row.utility_hint.electricity.last_reading
              ? t("handover.lastReading", {
                  value: row.utility_hint.electricity.last_reading.reading_value,
                })
              : undefined
          }
        />
        <FormattedNumberInput
          label={t("handover.water")}
          min={0}
          value={water}
          onValueChange={(value) => setWater(value ?? undefined)}
          placeholder={
            row.utility_hint.water.last_reading
              ? t("handover.lastReading", {
                  value: row.utility_hint.water.last_reading.reading_value,
                })
              : undefined
          }
        />
      </div>
      <p className="text-xs text-slate-500">{t("handover.meterNote")}</p>
      <div className="space-y-3">
        {items.map((item, index) => (
          <div key={index} className="rounded-xl border p-3">
            <div className="flex flex-wrap items-center gap-2">
              <input
                value={item.name}
                onChange={(event) => patch(index, { name: event.target.value })}
                className="h-9 min-w-48 flex-1 rounded-lg border border-slate-300 px-3 text-sm"
                aria-label={t("handover.itemName")}
              />
              {(["OK", "DAMAGED", "MISSING"] as const).map((condition) => (
                <button
                  key={condition}
                  type="button"
                  onClick={() => patch(index, { condition })}
                  className={cn(
                    "rounded-full px-3 py-1 text-xs font-semibold",
                    item.condition === condition
                      ? condition === "OK"
                        ? "bg-emerald-600 text-white"
                        : "bg-rose-600 text-white"
                      : "bg-slate-100 text-slate-600",
                  )}
                >
                  {t(`handover.conditions.${condition}`)}
                </button>
              ))}
              <button
                type="button"
                aria-label={t("handover.removeItem")}
                onClick={() => setItems(items.filter((_, i) => i !== index))}
                className="text-slate-400 hover:text-rose-600"
              >
                <Trash2 className="size-4" />
              </button>
            </div>
            {item.condition !== "OK" && (
              <div className="mt-2 space-y-2">
                <input
                  value={item.note ?? ""}
                  onChange={(event) => patch(index, { note: event.target.value })}
                  placeholder={t("handover.itemNote")}
                  className="h-9 w-full rounded-lg border border-slate-300 px-3 text-sm"
                />
                <PhotoPicker
                  value={item.photo_ids ?? []}
                  onChange={(ids) => patch(index, { photo_ids: ids })}
                  label={t("handover.addPhoto")}
                />
              </div>
            )}
          </div>
        ))}
        <Button
          variant="ghost"
          size="sm"
          leftIcon={<Plus className="size-4" />}
          onClick={() => setItems([...items, { name: "", condition: "OK" }])}
        >
          {t("handover.addItem")}
        </Button>
      </div>
      <div>
        <p className="mb-2 flex items-center gap-2 text-sm font-medium text-slate-700">
          <Camera className="size-4" aria-hidden /> {t("handover.roomPhotos")}
        </p>
        <PhotoPicker value={photos} onChange={setPhotos} label={t("handover.addPhoto")} />
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          className="size-4 accent-[#123b70]"
          checked={keys}
          onChange={(event) => setKeys(event.target.checked)}
        />{" "}
        {t("handover.keysReturned")}
      </label>
      <Textarea
        rows={2}
        value={note}
        onChange={(event) => setNote(event.target.value)}
        placeholder={t("handover.notePlaceholder")}
      />
      <div className="flex justify-end">
        <Button
          loading={act.isPending}
          disabled={!date || items.some((item) => !item.name.trim())}
          onClick={() =>
            act.mutate({
              action: "HANDOVER",
              handover_date: date,
              items: items.map((item) => ({
                ...item,
                name: item.name.trim(),
                note: item.note?.trim() || null,
              })),
              photo_ids: photos,
              meters: { electricity: electricity ?? null, water: water ?? null },
              keys_returned: keys,
              ...(note.trim() ? { note: note.trim() } : {}),
            })
          }
        >
          {t("handover.submit")}
        </Button>
      </div>
    </div>
  );
}

const DEDUCTION_TYPES: DeductionType[] = [
  "UTILITY",
  "RENT",
  "DAMAGE",
  "CLEANING",
  "FORFEIT",
  "OTHER",
];

function StatementSummary({ row }: { row: CheckoutDetail }) {
  const t = useTranslations("contracts.checkout");
  const fmt = useFormat();
  return (
    <div className="rounded-xl border">
      <dl className="divide-y text-sm">
        <div className="flex justify-between p-3">
          <dt>{t("statement.deposit")}</dt>
          <dd className="font-medium">{fmt.vnd(row.deposit_amount ?? 0)}</dd>
        </div>
        <div className="flex justify-between p-3">
          <dt>{t("statement.unpaid")}</dt>
          <dd className="font-medium">− {fmt.vnd(row.outstanding_amount ?? 0)}</dd>
        </div>
        {row.deductions.map((item, index) => (
          <div key={index} className="p-3">
            <div className="flex justify-between">
              <dt>
                {item.label}{" "}
                <span className="text-xs text-slate-400">
                  ({t(`statement.types.${item.type}`)})
                </span>
              </dt>
              <dd className="font-medium">− {fmt.vnd(item.amount)}</dd>
            </div>
            <Photos ids={item.photo_ids} />
          </div>
        ))}
        <div className="flex justify-between bg-slate-50 p-3 text-base font-semibold">
          <dt>
            {(row.tenant_owes_amount ?? 0) > 0 ? t("statement.owes") : t("statement.refund")}
          </dt>
          <dd
            className={
              (row.tenant_owes_amount ?? 0) > 0 ? "text-rose-700" : "text-emerald-700"
            }
          >
            {fmt.vnd(
              (row.tenant_owes_amount ?? 0) > 0
                ? (row.tenant_owes_amount ?? 0)
                : (row.deposit_refund_amount ?? 0),
            )}
          </dd>
        </div>
      </dl>
      {row.settlement_note && (
        <p className="border-t p-3 text-sm text-slate-600">{row.settlement_note}</p>
      )}
    </div>
  );
}

function StatementPanel({ row }: { row: CheckoutDetail }) {
  const t = useTranslations("contracts.checkout");
  const fmt = useFormat();
  const [lines, setLines] = useState<Deduction[]>(row.deductions.length ? row.deductions : []);
  const [note, setNote] = useState(row.settlement_note ?? "");
  const [reply, setReply] = useState("");
  const send = useAct(row.id, "statementToast");
  const respond = useAct(row.id, "savedToast");
  const patch = (index: number, value: Partial<Deduction>) =>
    setLines((current) =>
      current.map((line, i) => (i === index ? { ...line, ...value } : line)),
    );
  const deducted = lines.reduce((sum, line) => sum + (line.amount || 0), 0);
  const net = row.deposit_held - row.outstanding_preview - deducted;
  const editing = row.viewer === "owner" && ["HANDED_OVER", "DISPUTED"].includes(row.status);

  if (editing) {
    const hint = row.utility_hint;
    return (
      <div className="space-y-5">
        <Heading title={t("statement.ownerTitle")} body={t("statement.ownerBody")} />
        {row.status === "DISPUTED" && row.tenant_response_note && (
          <p className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-900">
            <strong>{t("statement.disputeFrom")}</strong> {row.tenant_response_note}
          </p>
        )}
        <div className="rounded-xl bg-slate-50 p-4 text-sm">
          <div className="flex justify-between">
            <span>{t("statement.deposit")}</span>
            <strong>{fmt.vnd(row.deposit_held)}</strong>
          </div>
          <div className="mt-2 flex justify-between">
            <span>{t("statement.unpaidAuto", { count: row.unpaid_bills.length })}</span>
            <strong>− {fmt.vnd(row.outstanding_preview)}</strong>
          </div>
          {row.unpaid_bills.map((bill) => (
            <p key={bill.id} className="mt-1 pl-3 text-xs text-slate-500">
              {bill.bill_code} · {fmt.vnd(bill.remaining)}
            </p>
          ))}
        </div>
        {row.forfeit_suggested && !lines.some((line) => line.type === "FORFEIT") && (
          <p className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-amber-50 p-3 text-sm text-amber-900">
            {t("statement.forfeitHint")}
            <Button
              size="sm"
              variant="outline"
              onClick={() =>
                setLines([
                  ...lines,
                  {
                    type: "FORFEIT",
                    label: t("statement.forfeitLabel"),
                    amount: row.deposit_held,
                  },
                ])
              }
            >
              {t("statement.addForfeit")}
            </Button>
          </p>
        )}
        {(hint.electricity.unit_price != null || hint.water.unit_price != null) && (
          <p className="text-xs text-slate-500">
            {t("statement.utilityHint", {
              electricity: hint.electricity.unit_price ?? "—",
              water: hint.water.unit_price ?? "—",
              eFinal: row.handover?.meters.electricity ?? "—",
              wFinal: row.handover?.meters.water ?? "—",
              eLast: hint.electricity.last_reading?.reading_value ?? "—",
              wLast: hint.water.last_reading?.reading_value ?? "—",
            })}
          </p>
        )}
        <div className="space-y-3">
          {lines.map((line, index) => (
            <div key={index} className="rounded-xl border p-3">
              <div className="grid gap-2 sm:grid-cols-[160px_1fr_180px_auto] sm:items-center">
                <select
                  value={line.type}
                  onChange={(event) =>
                    patch(index, { type: event.target.value as DeductionType })
                  }
                  className="h-9 rounded-lg border border-slate-300 bg-white px-2 text-sm"
                  aria-label={t("statement.type")}
                >
                  {DEDUCTION_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {t(`statement.types.${type}`)}
                    </option>
                  ))}
                </select>
                <input
                  value={line.label}
                  onChange={(event) => patch(index, { label: event.target.value })}
                  placeholder={t("statement.labelPlaceholder")}
                  className="h-9 rounded-lg border border-slate-300 px-3 text-sm"
                  aria-label={t("statement.label")}
                />
                <FormattedNumberInput
                  min={0}
                  suffix="₫"
                  value={line.amount || undefined}
                  onValueChange={(value) => patch(index, { amount: value ?? 0 })}
                  aria-label={t("statement.amount")}
                />
                <button
                  type="button"
                  aria-label={t("statement.remove")}
                  onClick={() => setLines(lines.filter((_, i) => i !== index))}
                  className="text-slate-400 hover:text-rose-600"
                >
                  <Trash2 className="size-4" />
                </button>
              </div>
              {line.type === "DAMAGE" && (
                <div className="mt-2">
                  <PhotoPicker
                    value={line.photo_ids ?? []}
                    onChange={(ids) => patch(index, { photo_ids: ids })}
                    label={t("statement.damagePhoto")}
                  />
                </div>
              )}
            </div>
          ))}
          <Button
            variant="ghost"
            size="sm"
            leftIcon={<Plus className="size-4" />}
            onClick={() => setLines([...lines, { type: "OTHER", label: "", amount: 0 }])}
          >
            {t("statement.addLine")}
          </Button>
        </div>
        <Textarea
          rows={2}
          value={note}
          onChange={(event) => setNote(event.target.value)}
          placeholder={t("statement.notePlaceholder")}
        />
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-900 p-4 text-white">
          <span>{net >= 0 ? t("statement.refund") : t("statement.owes")}</span>
          <strong className="text-xl">{fmt.vnd(Math.abs(net))}</strong>
        </div>
        <div className="flex justify-end">
          <Button
            loading={send.isPending}
            disabled={lines.some(
              (line) =>
                line.label.trim().length < 2 ||
                !line.amount ||
                (line.type === "DAMAGE" && !line.photo_ids?.length),
            )}
            onClick={() =>
              send.mutate({
                action: "STATEMENT",
                deductions: lines.map((line) => ({ ...line, label: line.label.trim() })),
                ...(note.trim() ? { note: note.trim() } : {}),
              })
            }
          >
            {t("statement.send")}
          </Button>
        </div>
      </div>
    );
  }
  // The tenant can give the refund account while waiting, so the refund is not held up later.
  const accountForm =
    row.viewer === "tenant" &&
    ["HANDED_OVER", "STATEMENT_SENT", "DISPUTED"].includes(row.status) ? (
      <RefundAccountForm row={row} />
    ) : null;
  if (row.status === "HANDED_OVER")
    return (
      <div className="space-y-4">
        <Heading title={t("statement.waitingTitle")} body={t("statement.waitingBody")} />
        {accountForm}
      </div>
    );
  return (
    <div className="space-y-4">
      <Heading
        title={t("statement.title")}
        body={
          row.status === "STATEMENT_SENT"
            ? t("statement.dueBody", {
                time: row.response_due_at ? fmt.dateTime(row.response_due_at) : "",
              })
            : row.tenant_response === "AUTO_ACCEPTED"
              ? t("statement.autoAccepted")
              : row.tenant_response === "DISPUTED"
                ? t("statement.disputedBody")
                : t("statement.acceptedBody")
        }
      />
      <StatementSummary row={row} />
      {row.viewer === "tenant" && row.status === "STATEMENT_SENT" && (
        <div className="space-y-3 rounded-xl border p-4">
          <Textarea
            rows={2}
            value={reply}
            onChange={(event) => setReply(event.target.value)}
            placeholder={t("statement.replyPlaceholder")}
          />
          <div className="flex flex-wrap justify-end gap-2">
            <Button
              variant="outline"
              loading={respond.isPending}
              onClick={() =>
                reply.trim().length >= 5
                  ? respond.mutate({
                      action: "RESPOND",
                      decision: "DISPUTE",
                      note: reply.trim(),
                    })
                  : toast.error(t("statement.disputeNeedsNote"))
              }
            >
              {t("statement.dispute")}
            </Button>
            <Button
              loading={respond.isPending}
              onClick={() =>
                respond.mutate({
                  action: "RESPOND",
                  decision: "ACCEPT",
                  ...(reply.trim() ? { note: reply.trim() } : {}),
                })
              }
            >
              {t("statement.accept")}
            </Button>
          </div>
        </div>
      )}
      {accountForm}
    </div>
  );
}

function RefundAccountForm({ row }: { row: CheckoutDetail }) {
  const t = useTranslations("contracts.checkout");
  const [bin, setBin] = useState(row.refund_bank_bin ?? "");
  const [number, setNumber] = useState(row.refund_account_number ?? "");
  const [name, setName] = useState(row.refund_account_name ?? "");
  const act = useAct(row.id, "accountToast");
  const holder = (value: string) =>
    value
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/đ/gi, "D")
      .toUpperCase();
  return (
    <div className="space-y-3 rounded-xl border p-4">
      <p className="text-sm font-semibold text-slate-800">{t("refund.accountTitle")}</p>
      <div className="grid gap-3 sm:grid-cols-3">
        <SearchableSelect
          label={t("refund.bank")}
          options={Object.entries(VN_BANKS)
            .map(([value, label]) => ({ value, label }))
            .sort((a, b) => a.label.localeCompare(b.label))}
          value={bin}
          onValueChange={setBin}
          placeholder={t("refund.bankPlaceholder")}
        />
        <Input
          label={t("refund.accountNumber")}
          value={number}
          inputMode="numeric"
          onChange={(event) => setNumber(event.target.value.replace(/[^A-Za-z0-9]/g, ""))}
        />
        <Input
          label={t("refund.accountName")}
          value={name}
          onChange={(event) => setName(holder(event.target.value))}
        />
      </div>
      <div className="flex justify-end">
        <Button
          size="sm"
          loading={act.isPending}
          disabled={!/^\d{6}$/.test(bin) || number.length < 6 || name.trim().length < 2}
          onClick={() =>
            act.mutate({
              action: "REFUND_ACCOUNT",
              bank_bin: bin,
              account_number: number,
              account_name: name.trim(),
            })
          }
        >
          {t("refund.saveAccount")}
        </Button>
      </div>
    </div>
  );
}

function RefundPanel({ row }: { row: CheckoutDetail }) {
  const t = useTranslations("contracts.checkout");
  const fmt = useFormat();
  const [reference, setReference] = useState("");
  const [proof, setProof] = useState<string[]>([]);
  const [issue, setIssue] = useState("");
  const paid = useAct(row.id, "refundSentToast");
  const confirm = useAct(row.id, "savedToast");
  const amount = row.deposit_refund_amount ?? 0;
  const transfer = row.refund_transfer;
  const qr = transfer
    ? `https://img.vietqr.io/image/${transfer.bank_bin}-${transfer.account_number}-compact2.png?${new URLSearchParams({ amount: String(transfer.amount), addInfo: transfer.content, accountName: transfer.account_name })}`
    : null;
  return (
    <div className="space-y-5">
      <Heading
        title={t("refund.title", { amount: fmt.vnd(amount) })}
        body={
          row.refund_due_date
            ? t("refund.due", { date: fmt.date(row.refund_due_date) })
            : undefined
        }
      />
      {row.refund_overdue && (
        <p className="rounded-xl bg-rose-50 p-3 text-sm text-rose-800">
          {t("refund.overdue")}
        </p>
      )}
      {row.refund_issue_note && (
        <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-900">
          <strong>{t("refund.issue")}</strong> {row.refund_issue_note}
        </p>
      )}
      {row.viewer === "tenant" &&
        ["HANDED_OVER", "STATEMENT_SENT", "DISPUTED", "REFUND_DUE"].includes(row.status) && (
          <RefundAccountForm row={row} />
        )}
      {row.viewer === "owner" &&
        row.status === "REFUND_DUE" &&
        (transfer && qr ? (
          <div className="grid gap-5 md:grid-cols-[240px_1fr]">
            <div className="flex flex-col items-center rounded-2xl bg-slate-50 p-4">
              {/* eslint-disable-next-line @next/next/no-img-element -- remote VietQR image */}
              <img
                src={qr}
                alt={t("refund.qrAlt")}
                className="size-52 rounded-xl bg-white object-contain p-2"
              />
              <a
                href={qr}
                target="_blank"
                rel="noreferrer"
                download
                className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-[#123b70]"
              >
                <Download className="size-4" /> {t("refund.downloadQr")}
              </a>
            </div>
            <div className="space-y-3 text-sm">
              <p>
                <span className="text-slate-500">{t("refund.bank")}: </span>
                <strong>{bankName(transfer.bank_bin)}</strong>
              </p>
              <p>
                <span className="text-slate-500">{t("refund.accountNumber")}: </span>
                <strong>{transfer.account_number}</strong>
              </p>
              <p>
                <span className="text-slate-500">{t("refund.accountName")}: </span>
                <strong>{transfer.account_name}</strong>
              </p>
              <p>
                <span className="text-slate-500">{t("refund.content")}: </span>
                <strong>{transfer.content}</strong>
              </p>
              <Input
                label={t("refund.reference")}
                value={reference}
                onChange={(event) => setReference(event.target.value)}
              />
              <PhotoPicker value={proof} onChange={setProof} label={t("refund.proof")} />
              <div className="flex justify-end">
                <Button
                  loading={paid.isPending}
                  onClick={() =>
                    paid.mutate({
                      action: "REFUND_PAID",
                      ...(reference.trim() ? { reference: reference.trim() } : {}),
                      proof_file_id: proof[0] ?? null,
                    })
                  }
                >
                  {t("refund.markPaid")}
                </Button>
              </div>
            </div>
          </div>
        ) : (
          <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-600">
            {t("refund.waitingAccount")}
          </p>
        ))}
      {row.status === "REFUND_SENT" && (
        <div className="space-y-3 rounded-xl border p-4">
          <p className="text-sm text-slate-700">
            {t("refund.sentAt", {
              time: row.refund_paid_at ? fmt.dateTime(row.refund_paid_at) : "",
            })}
            {row.refund_reference ? ` · ${row.refund_reference}` : ""}
          </p>
          {row.refund_proof_file_id && <Photos ids={[row.refund_proof_file_id]} />}
          {row.viewer === "tenant" && (
            <>
              <Textarea
                rows={2}
                value={issue}
                onChange={(event) => setIssue(event.target.value)}
                placeholder={t("refund.issuePlaceholder")}
              />
              <div className="flex flex-wrap justify-end gap-2">
                <Button
                  variant="outline"
                  loading={confirm.isPending}
                  onClick={() =>
                    issue.trim().length >= 5
                      ? confirm.mutate({
                          action: "REFUND_CONFIRM",
                          received: false,
                          note: issue.trim(),
                        })
                      : toast.error(t("refund.issueNeedsNote"))
                  }
                >
                  {t("refund.notReceived")}
                </Button>
                <Button
                  loading={confirm.isPending}
                  onClick={() => confirm.mutate({ action: "REFUND_CONFIRM", received: true })}
                >
                  {t("refund.received")}
                </Button>
              </div>
            </>
          )}
        </div>
      )}
      {row.viewer === "tenant" && row.status === "REFUND_DUE" && row.refund_account_number && (
        <p className="text-sm text-slate-600">{t("refund.tenantWaiting")}</p>
      )}
    </div>
  );
}

function DonePanel({ row }: { row: CheckoutDetail }) {
  const t = useTranslations("contracts.checkout");
  const fmt = useFormat();
  return (
    <div className="text-center">
      <span className="mx-auto grid size-14 place-items-center rounded-full bg-emerald-100 text-emerald-700">
        <DoorOpen className="size-7" aria-hidden />
      </span>
      <h2 className="mt-3 text-xl font-semibold">{t("done.title")}</h2>
      <p className="mt-1 text-sm text-slate-600">
        {t("done.body", {
          date: row.completed_at ? fmt.date(row.completed_at) : "",
          amount: fmt.vnd(row.deposit_refund_amount ?? 0),
        })}
      </p>
      {(row.tenant_owes_amount ?? 0) > 0 && (
        <p className="mt-2 text-sm text-rose-700">
          {t("done.owes", { amount: fmt.vnd(row.tenant_owes_amount ?? 0) })}
        </p>
      )}
    </div>
  );
}
