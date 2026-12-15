"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Building2,
  Download,
  Landmark,
  Pencil,
  Plus,
  ShieldCheck,
  Star,
  Trash2,
} from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { SearchableSelect } from "@/components/ui/searchable-select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useFormat } from "@/lib/i18n/use-format";
import { useAuthStore } from "@/lib/stores/auth.store";
import { toast } from "@/lib/utils/toast";
import { bankName, VN_BANKS } from "@/lib/banks";
import {
  accountQrUrl,
  billingQueryKeys,
  deletePaymentAccount,
  getPaymentAccounts,
  savePaymentAccount,
  type PaymentAccount,
  type PaymentAccountInput,
} from "@/lib/api/billing";

const BANK_OPTIONS = Object.entries(VN_BANKS)
  .map(([value, label]) => ({ value, label, description: value }))
  .sort((a, b) => a.label.localeCompare(b.label));
const EMPTY: PaymentAccountInput = {
  bank_bin: "",
  account_number: "",
  account_name: "",
  label: "",
  is_default: false,
};
const groupDigits = (value: string) => value.replace(/(.{4})(?=.)/g, "$1 ");
const validInput = (value: PaymentAccountInput) =>
  /^\d{6}$/.test(value.bank_bin) &&
  /^[A-Za-z0-9]{6,34}$/.test(value.account_number) &&
  value.account_name.trim().length >= 2;
/** Banks print holder names unaccented and uppercase; match that so the QR name check passes. */
const holderName = (value: string) =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/gi, "D")
    .toUpperCase();

export default function PaymentAccountsPage() {
  const t = useTranslations("billing.accounts");
  const fmt = useFormat();
  const isAdmin = useAuthStore((state) => state.user?.roles?.includes("admin") ?? false);
  const queryClient = useQueryClient();
  const accounts = useQuery({
    queryKey: billingQueryKeys.paymentAccounts,
    queryFn: ({ signal }) => getPaymentAccounts(signal),
  });
  const [editing, setEditing] = useState<{ id?: string; value: PaymentAccountInput } | null>(
    null,
  );
  const [deleting, setDeleting] = useState<PaymentAccount | null>(null);
  const refresh = () =>
    queryClient.invalidateQueries({ queryKey: billingQueryKeys.paymentAccounts });

  const save = useMutation({
    mutationFn: ({
      id,
      value,
      toastKey,
    }: {
      id?: string;
      value: PaymentAccountInput;
      toastKey: string;
    }) =>
      savePaymentAccount({ ...value, label: value.label?.trim() || null }, id).then(
        () => toastKey,
      ),
    onSuccess: async (toastKey) => {
      toast.success(t(toastKey));
      setEditing(null);
      await refresh();
    },
    onError: (error) => toast.apiError(error, t("errorToast")),
  });
  const remove = useMutation({
    mutationFn: (id: string) => deletePaymentAccount(id),
    onSuccess: async () => {
      toast.success(t("deletedToast"));
      setDeleting(null);
      await refresh();
    },
    onError: (error) => toast.apiError(error, t("errorToast")),
  });

  const rows = accounts.data?.data?.rows ?? [];
  const unlinked = accounts.data?.data?.unlinked_properties ?? [];
  const defaultAccount = rows.find((row) => row.is_default);
  const asInput = (
    row: PaymentAccount,
    patch: Partial<PaymentAccountInput> = {},
  ): PaymentAccountInput => ({
    bank_bin: row.bank_bin,
    account_number: row.account_number,
    account_name: row.account_name,
    label: row.label ?? "",
    is_default: row.is_default,
    ...patch,
  });

  if (isAdmin) {
    return (
      <div className="flex flex-col gap-6">
        <PageHeader title={t("adminTitle")} description={t("adminDescription")} />
        <div className="overflow-x-auto rounded-2xl border bg-white">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("colOwner")}</TableHead>
                <TableHead>{t("colBank")}</TableHead>
                <TableHead>{t("colAccount")}</TableHead>
                <TableHead>{t("colProperties")}</TableHead>
                <TableHead>{t("colUpdated")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((row) => (
                <TableRow key={row.id}>
                  <TableCell>
                    <p className="font-medium text-slate-900">{row.owner_name || "—"}</p>
                    <p className="text-xs text-slate-500">{row.owner_email}</p>
                  </TableCell>
                  <TableCell>{bankName(row.bank_bin)}</TableCell>
                  <TableCell>
                    <span className="font-mono">{row.account_number}</span>
                    <span className="ml-2 text-xs text-slate-500">{row.account_name}</span>
                    {row.is_default && (
                      <Badge variant="info" className="ml-2">
                        {t("default")}
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell className="text-sm text-slate-600">
                    {row.properties.map((property) => property.name).join(", ") || "—"}
                  </TableCell>
                  <TableCell className="text-sm text-slate-500">
                    {fmt.dateTime(row.updated_at)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t("title")}
        description={t("description")}
        actions={
          <Button
            leftIcon={<Plus />}
            onClick={() => setEditing({ value: { ...EMPTY, is_default: rows.length === 0 } })}
          >
            {t("add")}
          </Button>
        }
      />

      {accounts.isError && (
        <p role="alert" className="rounded-xl bg-rose-50 p-4 text-sm text-rose-800">
          {t("loadError")}
        </p>
      )}

      {defaultAccount && unlinked.length > 0 && (
        <div className="flex flex-col gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex gap-3">
            <Building2 className="mt-0.5 size-5 shrink-0 text-amber-700" aria-hidden />
            <div>
              <p className="font-semibold text-amber-900">
                {t("unlinkedTitle", { count: unlinked.length })}
              </p>
              <p className="mt-0.5 text-sm text-amber-900/80">
                {t("unlinkedBody", {
                  names: unlinked.map((property) => property.name).join(", "),
                })}
              </p>
            </div>
          </div>
          <Button
            variant="outline"
            className="shrink-0 bg-white"
            loading={save.isPending}
            onClick={() =>
              save.mutate({
                id: defaultAccount.id,
                value: asInput(defaultAccount),
                toastKey: "appliedToast",
              })
            }
          >
            {t("applyDefault")}
          </Button>
        </div>
      )}

      {accounts.isSuccess && rows.length === 0 ? (
        <div className="flex flex-col items-center rounded-2xl border border-dashed bg-white px-6 py-14 text-center">
          <span className="grid size-14 place-items-center rounded-2xl bg-[#123b70]/8 text-[#123b70]">
            <Landmark className="size-7" aria-hidden />
          </span>
          <h2 className="mt-4 text-lg font-semibold text-slate-900">{t("emptyTitle")}</h2>
          <p className="mt-1 max-w-md text-sm leading-6 text-slate-600">{t("emptyBody")}</p>
          <Button
            className="mt-5"
            leftIcon={<Plus />}
            onClick={() => setEditing({ value: { ...EMPTY, is_default: true } })}
          >
            {t("add")}
          </Button>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 2xl:grid-cols-3">
          {rows.map((row) => (
            <article
              key={row.id}
              className={`flex flex-col rounded-2xl border bg-white p-5 shadow-sm transition-shadow hover:shadow-md ${row.is_default ? "border-[#123b70]/30 ring-1 ring-[#123b70]/10" : ""}`}
            >
              <header className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
                    {bankName(row.bank_bin)}
                  </p>
                  <p className="mt-1 truncate font-semibold text-slate-900">
                    {row.label || row.account_name}
                  </p>
                </div>
                {row.is_default && (
                  <Badge variant="info" className="shrink-0 gap-1">
                    <Star className="size-3 fill-current" aria-hidden /> {t("default")}
                  </Badge>
                )}
              </header>
              <div className="mt-4 flex gap-4">
                {/* eslint-disable-next-line @next/next/no-img-element -- remote VietQR image */}
                <img
                  src={accountQrUrl(row)}
                  alt={t("qrAlt", { account: row.account_number })}
                  className="size-32 shrink-0 rounded-xl border bg-white object-contain p-1"
                  loading="lazy"
                />
                <dl className="min-w-0 space-y-2 text-sm">
                  <div>
                    <dt className="text-xs text-slate-500">{t("accountNumberLabel")}</dt>
                    <dd className="font-mono text-base font-semibold tracking-wide text-slate-900">
                      {groupDigits(row.account_number)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-500">{t("accountNameLabel")}</dt>
                    <dd className="font-medium text-slate-800">{row.account_name}</dd>
                  </div>
                </dl>
              </div>
              <div className="mt-4 border-t pt-3">
                <p className="text-xs text-slate-500">{t("usedBy")}</p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {row.properties.length ? (
                    row.properties.map((property) => (
                      <span
                        key={property.id}
                        className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700"
                      >
                        {property.name}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-slate-400">{t("usedByNone")}</span>
                  )}
                </div>
              </div>
              <footer className="mt-auto flex flex-wrap items-center gap-2 pt-4">
                {!row.is_default && (
                  <Button
                    size="sm"
                    variant="outline"
                    leftIcon={<Star />}
                    disabled={save.isPending}
                    onClick={() =>
                      save.mutate({
                        id: row.id,
                        value: asInput(row, { is_default: true }),
                        toastKey: "defaultToast",
                      })
                    }
                  >
                    {t("makeDefault")}
                  </Button>
                )}
                <Button
                  size="sm"
                  variant="ghost"
                  leftIcon={<Pencil />}
                  onClick={() => setEditing({ id: row.id, value: asInput(row) })}
                >
                  {t("edit")}
                </Button>
                <a
                  href={accountQrUrl(row)}
                  download={`VietQR-${row.account_number}.png`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
                >
                  <Download className="size-4" aria-hidden /> {t("downloadQr")}
                </a>
                <Button
                  size="sm"
                  variant="ghost"
                  className="ml-auto text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                  leftIcon={<Trash2 />}
                  onClick={() => setDeleting(row)}
                >
                  {t("delete")}
                </Button>
              </footer>
            </article>
          ))}
        </div>
      )}

      <p className="flex items-start gap-2 text-xs leading-5 text-slate-500">
        <ShieldCheck className="mt-0.5 size-4 shrink-0" aria-hidden /> {t("securityNote")}
      </p>

      <AccountDialog
        key={editing ? (editing.id ?? "new") : "closed"}
        editing={editing}
        saving={save.isPending}
        onClose={() => setEditing(null)}
        onSave={(value) =>
          save.mutate({
            ...(editing?.id ? { id: editing.id } : {}),
            value,
            toastKey: "savedToast",
          })
        }
      />
      <ConfirmDialog
        open={deleting !== null}
        onOpenChange={(open) => !open && setDeleting(null)}
        title={t("deleteTitle")}
        description={t("deleteBody")}
        confirmLabel={t("deleteConfirm")}
        variant="delete"
        isLoading={remove.isPending}
        onConfirm={() => deleting && remove.mutate(deleting.id)}
      />
    </div>
  );
}

function AccountDialog({
  editing,
  saving,
  onClose,
  onSave,
}: {
  editing: { id?: string; value: PaymentAccountInput } | null;
  saving: boolean;
  onClose: () => void;
  onSave: (value: PaymentAccountInput) => void;
}) {
  const t = useTranslations("billing.accounts");
  const [value, setValue] = useState<PaymentAccountInput>(editing?.value ?? EMPTY);
  const set = (patch: Partial<PaymentAccountInput>) =>
    setValue((current) => ({ ...current, ...patch }));
  const ready = validInput(value);
  return (
    <Dialog open={editing !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>{editing?.id ? t("dialogEdit") : t("dialogCreate")}</DialogTitle>
          <DialogDescription>{t("dialogHint")}</DialogDescription>
        </DialogHeader>
        <form
          className="grid gap-6 sm:grid-cols-[1fr_200px]"
          onSubmit={(event) => {
            event.preventDefault();
            if (ready)
              onSave({ ...value, account_name: holderName(value.account_name).trim() });
          }}
        >
          <div className="space-y-4">
            <SearchableSelect
              label={t("bankLabel")}
              required
              options={BANK_OPTIONS}
              value={value.bank_bin}
              onValueChange={(bank_bin) => set({ bank_bin })}
              placeholder={t("bankPlaceholder")}
              searchPlaceholder={t("bankSearch")}
            />
            <Input
              label={t("accountNumberLabel")}
              required
              inputMode="numeric"
              autoComplete="off"
              value={value.account_number}
              onChange={(event) =>
                set({ account_number: event.target.value.replace(/[^A-Za-z0-9]/g, "") })
              }
              maxLength={34}
            />
            <Input
              label={t("accountNameLabel")}
              required
              value={value.account_name}
              onChange={(event) => set({ account_name: holderName(event.target.value) })}
              placeholder={t("accountNamePlaceholder")}
              maxLength={128}
            />
            <Input
              label={t("labelLabel")}
              value={value.label ?? ""}
              onChange={(event) => set({ label: event.target.value })}
              placeholder={t("labelPlaceholder")}
              maxLength={80}
            />
            {!editing?.value.is_default && (
              <label className="flex items-start gap-2 text-sm text-slate-700">
                <input
                  type="checkbox"
                  className="mt-0.5 size-4 accent-[#123b70]"
                  checked={Boolean(value.is_default)}
                  onChange={(event) => set({ is_default: event.target.checked })}
                />
                {t("defaultCheckbox")}
              </label>
            )}
          </div>
          <aside className="flex flex-col items-center rounded-2xl bg-slate-50 p-4 text-center">
            <p className="text-xs font-semibold text-slate-600">{t("preview")}</p>
            <div className="mt-3 grid size-40 place-items-center rounded-xl border bg-white">
              {ready ? (
                // eslint-disable-next-line @next/next/no-img-element -- remote VietQR image
                <img
                  src={accountQrUrl(value)}
                  alt={t("qrAlt", { account: value.account_number })}
                  className="size-36 object-contain"
                />
              ) : (
                <Landmark className="size-10 text-slate-300" aria-hidden />
              )}
            </div>
            <p className="mt-3 text-xs leading-5 text-slate-500">{t("previewHint")}</p>
          </aside>
          <DialogFooter className="sm:col-span-2">
            <Button type="button" variant="outline" onClick={onClose}>
              {t("cancel")}
            </Button>
            <Button type="submit" loading={saving} disabled={!ready}>
              {t("save")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
