"use client";

import { useEffect, useMemo, useState } from "react";
import { usePathname } from "@/i18n/navigation";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { CalendarDays, FileSignature, Plus, RefreshCw, Upload } from "lucide-react";
import { useGetProperties } from "@/api/endpoints/property";
import { useGetRooms } from "@/api/endpoints/room";
import { useGetOwnerDirectory } from "@/api/endpoints/owner-directory";
import { useUploadMultipleFiles } from "@/api/endpoints/files";
import { useGetContractTypes } from "@/api/endpoints/contract-types";
import { Link } from "@/i18n/navigation";
import { useResidents } from "@/lib/api/resident-domain";
import {
  activateContract,
  cancelContract,
  contractFileUrl,
  createContractDraft,
  endExpiredContract,
  recordContractExecution,
  renewContract,
  submitContract,
  terminateContract,
  updateContractDraft,
  useContracts,
  type ContractRecord,
  type ContractStatus,
} from "@/lib/api/contracts";
import { PageHeader } from "@/components/layout/page-header";
import { SignatureCapture } from "@/components/contracts/SignatureCapture";
import { Pagination } from "@/components/ui/pagination";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FormattedNumberInput } from "@/components/ui/formatted-number-input";
import { useAuthStore } from "@/lib/stores";
import { vietnamDateString } from "@/lib/i18n/format";
import { toast } from "@/lib/utils/toast";
import { useFormat } from "@/lib/i18n/use-format";

const statusLabelKeys: Record<ContractStatus, string> = {
  DRAFT: "contracts.statuses.DRAFT",
  PENDING_SIGNATURE: "contracts.statuses.PENDING_SIGNATURE",
  SIGNED: "contracts.statuses.SIGNED",
  ACTIVE: "contracts.statuses.ACTIVE",
  ENDING_SOON: "contracts.statuses.ENDING_SOON",
  ENDED: "contracts.statuses.ENDED",
  TERMINATED: "contracts.statuses.TERMINATED",
  ARCHIVED: "contracts.statuses.ARCHIVED",
  CANCELLED: "contracts.statuses.CANCELLED",
};

const filterValues: { value: ContractStatus | ""; labelKey: string | null }[] = [
  { value: "", labelKey: null },
  { value: "DRAFT", labelKey: statusLabelKeys.DRAFT },
  { value: "PENDING_SIGNATURE", labelKey: "contracts.filters.PENDING_SIGNATURE" },
  { value: "SIGNED", labelKey: statusLabelKeys.SIGNED },
  { value: "ACTIVE", labelKey: statusLabelKeys.ACTIVE },
  { value: "ENDING_SOON", labelKey: statusLabelKeys.ENDING_SOON },
  { value: "ENDED", labelKey: statusLabelKeys.ENDED },
  { value: "TERMINATED", labelKey: statusLabelKeys.TERMINATED },
  { value: "CANCELLED", labelKey: statusLabelKeys.CANCELLED },
  { value: "ARCHIVED", labelKey: statusLabelKeys.ARCHIVED },
];

function roomStatusLabelKey(status: string): string | null {
  switch (status) {
    case "VACANT":
      return "contracts.roomStatuses.VACANT";
    case "RESERVED":
      return "contracts.roomStatuses.RESERVED";
    case "OCCUPIED":
      return "contracts.roomStatuses.OCCUPIED";
    case "MAINTENANCE":
      return "contracts.roomStatuses.MAINTENANCE";
    default:
      return null;
  }
}

const MAX_CONTRACT_PDF_BYTES = 10 * 1024 * 1024;

async function validateContractPdf(
  file: File,
  messages: { pdfTooLarge: string; notPdf: string; invalidSignature: string },
) {
  if (file.size > MAX_CONTRACT_PDF_BYTES) {
    throw new Error(messages.pdfTooLarge);
  }
  if (!file.name.toLowerCase().endsWith(".pdf")) {
    throw new Error(messages.notPdf);
  }
  const signature = new TextDecoder().decode(await file.slice(0, 5).arrayBuffer());
  if (signature !== "%PDF-") {
    throw new Error(messages.invalidSignature);
  }
}

function isoDateToDisplay(value: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  return match ? `${match[3]}/${match[2]}/${match[1]}` : "";
}

function displayDateToIso(value: string) {
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(value);
  if (!match) return null;
  const [, day, month, year] = match;
  const date = new Date(Number(year), Number(month) - 1, Number(day));
  if (
    date.getFullYear() !== Number(year) ||
    date.getMonth() !== Number(month) - 1 ||
    date.getDate() !== Number(day)
  ) {
    return null;
  }
  return `${year}-${month}-${day}`;
}

function normalizeDateInput(value: string) {
  const digits = value.replace(/\D/g, "").slice(0, 8);
  return [digits.slice(0, 2), digits.slice(2, 4), digits.slice(4)].filter(Boolean).join("/");
}

function VietnameseDateField({
  label,
  value,
  onChange,
  required = false,
  min,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  min?: string;
}) {
  const t = useTranslations("contracts");
  const [text, setText] = useState(() => isoDateToDisplay(value));
  const [error, setError] = useState("");

  function update(nextValue: string) {
    const normalized = normalizeDateInput(nextValue);
    setText(normalized);
    if (!normalized) {
      onChange("");
      setError("");
      return;
    }
    const iso = displayDateToIso(normalized);
    if (!iso) {
      onChange("");
      setError(normalized.length === 10 ? t("contracts.page.dateInvalid") : "");
      return;
    }
    if (min && iso < min) {
      onChange("");
      setError(t("contracts.page.dateMin", { date: isoDateToDisplay(min) }));
      return;
    }
    setError("");
    onChange(iso);
  }

  return (
    <label className="text-sm font-medium">
      {label} {required ? <span className="text-rose-600">*</span> : null}
      <input
        type="text"
        inputMode="numeric"
        autoComplete="off"
        value={text}
        onChange={(event) => update(event.target.value)}
        placeholder="dd/mm/yyyy"
        aria-invalid={Boolean(error)}
        className="mt-2 h-11 w-full rounded-lg border border-slate-300 px-3"
      />
      {error ? (
        <span role="alert" className="mt-1 block text-xs font-normal text-rose-700">
          {error}
        </span>
      ) : null}
    </label>
  );
}

function compareRooms(
  left: { floor?: number | null; name: string; code: string },
  right: { floor?: number | null; name: string; code: string },
) {
  const floorDifference = (left.floor ?? 0) - (right.floor ?? 0);
  if (floorDifference) return floorDifference;
  return `${left.name} ${left.code}`.localeCompare(`${right.name} ${right.code}`, "vi", {
    numeric: true,
    sensitivity: "base",
  });
}

function ContractActionCard({
  contract,
  canManage,
  canDownload,
  highlighted = false,
  roomLabel,
  residentLabel,
}: {
  contract: ContractRecord;
  canManage: boolean;
  canDownload: boolean;
  highlighted?: boolean;
  roomLabel?: string;
  residentLabel?: string;
}) {
  const t = useTranslations("contracts");
  const fmt = useFormat();
  const queryClient = useQueryClient();
  const upload = useUploadMultipleFiles({
    mutation: {
      onError: (error: unknown) =>
        toast.apiError(error, t("contracts.card.execution.uploadError")),
    },
  });
  const [draftFile, setDraftFile] = useState<File | null>(null);
  const [executedFile, setExecutedFile] = useState<File | null>(null);
  const [draftFileId, setDraftFileId] = useState<string | null>(null);
  const [executedFileId, setExecutedFileId] = useState<string | null>(null);
  const [providerReference, setProviderReference] = useState("");
  const [cancelReason, setCancelReason] = useState("");
  const [externalHandoffCancelled, setExternalHandoffCancelled] = useState(false);
  const [terminationReason, setTerminationReason] = useState("");
  const [renewalStart, setRenewalStart] = useState("");
  const [renewalEnd, setRenewalEnd] = useState("");
  const [renewalRent, setRenewalRent] = useState<number>();
  const [showRenewal, setShowRenewal] = useState(false);
  const [showDraftEdit, setShowDraftEdit] = useState(false);
  const [draftStart, setDraftStart] = useState(contract.start_date);
  const [draftEnd, setDraftEnd] = useState(contract.end_date ?? "");
  const [draftRent, setDraftRent] = useState<number>(Number(contract.monthly_rent));
  const [draftDeposit, setDraftDeposit] = useState<number>(Number(contract.deposit_amount));
  const [draftPaymentDay, setDraftPaymentDay] = useState(String(contract.payment_day));
  const [signMethod, setSignMethod] = useState<"IN_APP_SIGNATURE" | "PAPER_SCAN">(
    "IN_APP_SIGNATURE",
  );
  const pathname = usePathname();
  const today = vietnamDateString();

  const refresh = async () =>
    queryClient.invalidateQueries({ queryKey: ["/api/v1/contracts"] });
  const submitMutation = useMutation({
    mutationFn: (data: { draft_file_id: string }) =>
      submitContract(contract.id, {
        version: contract.version,
        signature_method: "PAPER_SCAN",
        ...data,
      }),
    onSuccess: async () => {
      toast.success(t("contracts.card.draft.submitSuccess"));
      await refresh();
    },
    onError: (error: unknown) => toast.apiError(error, t("contracts.card.draft.submitError")),
  });
  const inAppSubmitMutation = useMutation({
    mutationFn: (signatureImage?: string) =>
      submitContract(contract.id, {
        version: contract.version,
        signature_method: "IN_APP_SIGNATURE",
        consent: true,
        ...(signatureImage ? { signature_image: signatureImage } : {}),
      }),
    onSuccess: async () => {
      toast.success(t("contracts.card.esign.submitSuccess"));
      await refresh();
    },
    onError: (error: unknown) => toast.apiError(error, t("contracts.card.draft.submitError")),
  });
  const updateDraftMutation = useMutation({
    mutationFn: () =>
      updateContractDraft(contract.id, {
        version: contract.version,
        start_date: draftStart,
        end_date: draftEnd || null,
        monthly_rent: draftRent,
        deposit_amount: draftDeposit,
        payment_day: Number(draftPaymentDay),
      }),
    onSuccess: async () => {
      toast.success(t("contracts.card.draft.updateSuccess"));
      setShowDraftEdit(false);
      await refresh();
    },
    onError: (error: unknown) => toast.apiError(error, t("contracts.card.draft.updateError")),
  });
  const executionMutation = useMutation({
    mutationFn: (data: { signed_file_id: string; signing_reference?: string }) =>
      recordContractExecution(contract.id, { version: contract.version, ...data }),
    onSuccess: async () => {
      toast.success(t("contracts.card.execution.success"));
      await refresh();
    },
    onError: (error: unknown) => toast.apiError(error, t("contracts.card.execution.error")),
  });
  const cancelMutation = useMutation({
    mutationFn: () =>
      cancelContract(contract.id, {
        version: contract.version,
        reason: cancelReason.trim(),
        ...(contract.signature_method === "EXTERNAL_ESIGN"
          ? { external_handoff_cancelled: externalHandoffCancelled }
          : {}),
      }),
    onSuccess: async () => {
      toast.success(t("contracts.card.cancelSuccess"));
      await refresh();
    },
    onError: (error: unknown) => toast.apiError(error, t("contracts.card.cancelError")),
  });
  const activateMutation = useMutation({
    mutationFn: () => activateContract(contract.id, contract.version),
    onSuccess: async () => {
      toast.success(t("contracts.card.activateSuccess"));
      await refresh();
    },
    onError: (error: unknown) => toast.apiError(error, t("contracts.card.activateError")),
  });
  const terminateMutation = useMutation({
    mutationFn: () =>
      terminateContract(contract.id, { version: contract.version, reason: terminationReason }),
    onSuccess: async () => {
      toast.success(t("contracts.card.terminateSuccess"));
      setTerminationReason("");
      await refresh();
    },
    onError: (error: unknown) => toast.apiError(error, t("contracts.card.terminateError")),
  });
  const endMutation = useMutation({
    mutationFn: () => endExpiredContract(contract.id, contract.version),
    onSuccess: async () => {
      toast.success(t("contracts.card.endSuccess"));
      await refresh();
    },
    onError: (error: unknown) => toast.apiError(error, t("contracts.card.endError")),
  });
  const renewMutation = useMutation({
    mutationFn: () =>
      renewContract(contract.id, {
        version: contract.version,
        start_date: renewalStart,
        ...(renewalEnd ? { end_date: renewalEnd } : {}),
        ...(renewalRent !== undefined ? { monthly_rent: renewalRent } : {}),
      }),
    onSuccess: async () => {
      toast.success(t("contracts.card.renewalSuccess"));
      setShowRenewal(false);
      await refresh();
    },
    onError: (error: unknown) => toast.apiError(error, t("contracts.card.renewalError")),
  });

  async function uploadPdf(file: File, title: string) {
    await validateContractPdf(file, {
      pdfTooLarge: t("contracts.errors.pdfTooLarge"),
      notPdf: t("contracts.errors.notPdf"),
      invalidSignature: t("contracts.errors.invalidSignature"),
    });
    const response = await upload.mutateAsync({
      data: { files: [file], title, is_library: false },
    });
    const id = response.data?.[0]?.id;
    if (!id) throw new Error(t("contracts.errors.noFileId"));
    return id;
  }

  async function handleSubmitForSignature() {
    try {
      if (!draftFileId && !draftFile)
        throw new Error(t("contracts.card.draft.selectDraftPdf"));
      const fileId =
        draftFileId ??
        (await uploadPdf(draftFile!, `Dự thảo hợp đồng ${contract.contract_number}`));
      setDraftFileId(fileId);
      await submitMutation.mutateAsync({ draft_file_id: fileId });
    } catch (error) {
      if (error instanceof Error && !("response" in error)) toast.error(error.message);
    }
  }

  async function handleRecordExecution() {
    try {
      if (!executedFileId && !executedFile)
        throw new Error(t("contracts.card.execution.selectSignedPdf"));
      if (contract.signature_method === "EXTERNAL_ESIGN" && !providerReference.trim())
        throw new Error(t("contracts.card.execution.providerRefRequired"));
      const fileId =
        executedFileId ??
        (await uploadPdf(executedFile!, `Hợp đồng đã ký ${contract.contract_number}`));
      setExecutedFileId(fileId);
      await executionMutation.mutateAsync({
        signed_file_id: fileId,
        ...(providerReference.trim() ? { signing_reference: providerReference.trim() } : {}),
      });
    } catch (error) {
      if (error instanceof Error && !("response" in error)) toast.error(error.message);
    }
  }

  const busy =
    upload.isPending ||
    submitMutation.isPending ||
    inAppSubmitMutation.isPending ||
    executionMutation.isPending ||
    cancelMutation.isPending ||
    updateDraftMutation.isPending ||
    activateMutation.isPending ||
    terminateMutation.isPending ||
    endMutation.isPending ||
    renewMutation.isPending;

  return (
    <article
      id={`contract-${contract.id}`}
      className={`scroll-mt-6 rounded-2xl border bg-white p-5 shadow-sm transition sm:p-6 ${highlighted ? "border-[#123b70] ring-2 ring-[#123b70]/15" : "border-slate-200"}`}
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold tracking-wide text-slate-500">
            {contract.contract_number}
          </p>
          <h2 className="mt-2 text-lg font-semibold text-slate-900">
            {Object.hasOwn(statusLabelKeys, contract.status)
              ? t(statusLabelKeys[contract.status])
              : contract.status}
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            {t("contracts.card.room")}{" "}
            <span className="font-medium text-slate-800">
              {roomLabel ?? contract.room_id.slice(0, 8)}
            </span>{" "}
            · {t("contracts.card.resident")}{" "}
            <span className="font-medium text-slate-800">
              {residentLabel ?? contract.resident_id.slice(0, 8)}
            </span>
          </p>
        </div>
        <span className="rounded-full bg-[#edf3fb] px-3 py-1.5 text-xs font-semibold text-[#123b70]">
          {t("contracts.card.version", { version: contract.version })}
        </span>
      </div>
      <div className="mt-5 grid gap-3 border-y border-slate-100 py-4 text-sm sm:grid-cols-3">
        <p>
          <span className="text-slate-500">{t("contracts.card.rent")}</span>
          <br />
          <strong>{fmt.vnd(contract.monthly_rent)}</strong>
        </p>
        <p>
          <span className="text-slate-500">{t("contracts.card.startDate")}</span>
          <br />
          <strong>{fmt.date(contract.start_date)}</strong>
        </p>
        <p>
          <span className="text-slate-500">{t("contracts.card.endDate")}</span>
          <br />
          <strong>
            {contract.end_date ? fmt.date(contract.end_date) : t("contracts.card.noEndDate")}
          </strong>
        </p>
      </div>
      {canDownload && contract.draft_file_id ? (
        <a
          className="mt-4 inline-flex text-sm font-semibold text-[#123b70] hover:text-[#b85e15]"
          href={contractFileUrl(contract.draft_file_id)}
          target="_blank"
          rel="noreferrer"
        >
          {t("contracts.card.viewDraftPdf")}
        </a>
      ) : null}
      {canDownload && (
        <Link
          className="mt-4 ml-4 inline-flex text-sm font-semibold text-[#123b70] hover:text-[#b85e15]"
          href={`/print/contracts/${contract.id}`}
          target="_blank"
        >
          {t("contracts.card.printContract")}
        </Link>
      )}

      {canManage && contract.status === "DRAFT" && (
        <div className="mt-5 rounded-xl border border-[#eee5d5] bg-[#fcfaf5] p-4">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-[#eee5d5] pb-4">
            <div>
              <h3 className="font-semibold">{t("contracts.card.draft.title")}</h3>
              <p className="mt-1 text-sm text-slate-600">
                {t("contracts.card.draft.subtitle")}
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              disabled={busy}
              onClick={() => setShowDraftEdit((value) => !value)}
              className="rounded-full"
            >
              {showDraftEdit
                ? t("contracts.card.draft.closeEdit")
                : t("contracts.card.draft.edit")}
            </Button>
          </div>
          {showDraftEdit ? (
            <div className="mb-5 grid gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-2">
              <VietnameseDateField
                label={t("contracts.card.startDate")}
                value={draftStart}
                onChange={setDraftStart}
                required
              />
              <VietnameseDateField
                label={t("contracts.card.draft.endDate")}
                value={draftEnd}
                onChange={setDraftEnd}
                min={draftStart || undefined}
              />
              <FormattedNumberInput
                label={t("contracts.card.draft.rent")}
                value={draftRent}
                onValueChange={(value) => setDraftRent(value ?? 0)}
                min={1}
                step={100_000}
                suffix="₫"
                required
              />
              <FormattedNumberInput
                label={t("contracts.card.draft.deposit")}
                value={draftDeposit}
                onValueChange={(value) => setDraftDeposit(value ?? 0)}
                min={0}
                step={100_000}
                suffix="₫"
                required
              />
              <label className="text-sm font-medium sm:col-span-2">
                {t("contracts.card.draft.paymentDay")}
                <input
                  type="number"
                  min={1}
                  max={31}
                  value={draftPaymentDay}
                  onChange={(event) => setDraftPaymentDay(event.target.value)}
                  className="mt-2 h-11 w-full rounded-lg border border-slate-300 px-3"
                />
              </label>
              <Button
                type="button"
                disabled={
                  busy ||
                  !draftStart ||
                  draftRent <= 0 ||
                  Number(draftPaymentDay) < 1 ||
                  Number(draftPaymentDay) > 31
                }
                onClick={() => updateDraftMutation.mutate()}
                className="rounded-full sm:col-span-2"
              >
                {updateDraftMutation.isPending
                  ? t("contracts.card.draft.saving")
                  : t("contracts.card.draft.save")}
              </Button>
            </div>
          ) : null}
          <h3 className="font-semibold">{t("contracts.card.esign.methodTitle")}</h3>
          <div
            role="radiogroup"
            aria-label={t("contracts.card.esign.methodTitle")}
            className="mt-3 grid gap-2 sm:grid-cols-2"
          >
            {(["IN_APP_SIGNATURE", "PAPER_SCAN"] as const).map((method) => (
              <label
                key={method}
                className={`flex cursor-pointer items-start gap-2.5 rounded-xl border bg-white p-3 text-sm ${signMethod === method ? "border-[#123b70] ring-2 ring-[#123b70]/15" : "border-slate-200"}`}
              >
                <input
                  type="radio"
                  name={`sign-method-${contract.id}`}
                  checked={signMethod === method}
                  onChange={() => setSignMethod(method)}
                  className="mt-1 accent-[#123b70]"
                />
                <span>
                  <span className="block font-semibold">
                    {t(`contracts.card.esign.methods.${method}.label`)}
                  </span>
                  <span className="mt-0.5 block text-slate-600">
                    {t(`contracts.card.esign.methods.${method}.description`)}
                  </span>
                </span>
              </label>
            ))}
          </div>
          {signMethod === "IN_APP_SIGNATURE" ? (
            <div className="mt-5 max-w-xl">
              <p className="text-sm leading-6 text-slate-600">
                {t("contracts.card.esign.submitDescription")}{" "}
                <Link
                  href={`/print/contracts/${contract.id}`}
                  target="_blank"
                  className="font-semibold text-[#123b70] hover:text-[#b85e15]"
                >
                  {t("contracts.card.esign.preview")}
                </Link>
              </p>
              <div className="mt-4">
                <SignatureCapture
                  returnTo={pathname}
                  confirmLabel={t("contracts.card.esign.submit")}
                  pending={inAppSubmitMutation.isPending}
                  disabled={busy}
                  onConfirm={(image) => inAppSubmitMutation.mutate(image)}
                />
              </div>
            </div>
          ) : (
            <div className="mt-5">
              <h3 className="font-semibold">{t("contracts.card.draft.submitTitle")}</h3>
              <p className="mt-1 text-sm leading-6 text-slate-600">
                {t("contracts.card.draft.submitDescription")}
              </p>
              <div className="mt-4 max-w-xl">
                <label className="block text-sm font-medium">
                  {t("contracts.card.draft.pdfLabel")} <span className="text-rose-600">*</span>
                  <input
                    type="file"
                    disabled={busy}
                    accept="application/pdf,.pdf"
                    onChange={(event) => {
                      setDraftFile(event.target.files?.[0] ?? null);
                      setDraftFileId(null);
                    }}
                    className="mt-2 block w-full text-sm text-slate-600 file:mr-3 file:rounded-full file:border-0 file:bg-white file:px-4 file:py-2 file:text-sm file:font-semibold file:text-[#123b70]"
                  />
                  {draftFile ? (
                    <span className="mt-2 block text-xs font-normal text-emerald-700">
                      {t("contracts.card.draft.selectedFile", {
                        name: draftFile.name,
                        size: fmt.bytes(draftFile.size),
                      })}
                    </span>
                  ) : null}
                </label>
              </div>
              <Button
                type="button"
                disabled={busy || (!draftFile && !draftFileId)}
                onClick={() => void handleSubmitForSignature()}
                className="mt-4 rounded-full"
                leftIcon={<FileSignature className="size-4" />}
              >
                {submitMutation.isPending
                  ? t("contracts.card.draft.sending")
                  : t("contracts.card.draft.submit")}
              </Button>
            </div>
          )}
        </div>
      )}

      {contract.status === "PENDING_SIGNATURE" &&
        contract.signature_method === "IN_APP_SIGNATURE" && (
          <div className="mt-5 rounded-xl border border-[#dbe6f5] bg-[#f5f8fc] p-4">
            <h3 className="font-semibold">{t("contracts.card.esign.waitingTitle")}</h3>
            <p className="mt-1 text-sm leading-6 text-slate-600">
              {t("contracts.card.esign.waitingDescription")}
            </p>
          </div>
        )}

      {canManage &&
        contract.status === "PENDING_SIGNATURE" &&
        contract.signature_method !== "IN_APP_SIGNATURE" && (
          <div className="mt-5 rounded-xl border border-[#dbe6f5] bg-[#f5f8fc] p-4">
            <h3 className="font-semibold">{t("contracts.card.execution.title")}</h3>
            <p className="mt-1 text-sm leading-6 text-slate-600">
              {t("contracts.card.execution.description")}
            </p>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <label className="block text-sm font-medium">
                {t("contracts.card.execution.pdfLabel")}
                <input
                  type="file"
                  disabled={busy}
                  accept="application/pdf,.pdf"
                  onChange={(event) => {
                    setExecutedFile(event.target.files?.[0] ?? null);
                    setExecutedFileId(null);
                  }}
                  className="mt-2 block w-full text-sm text-slate-600 file:mr-3 file:rounded-full file:border-0 file:bg-white file:px-4 file:py-2 file:text-sm file:font-semibold file:text-[#123b70]"
                />
                {executedFile ? (
                  <span className="mt-2 block text-xs font-normal text-emerald-700">
                    {t("contracts.card.draft.selectedFile", {
                      name: executedFile.name,
                      size: fmt.bytes(executedFile.size),
                    })}
                  </span>
                ) : null}
              </label>
              {contract.signature_method === "EXTERNAL_ESIGN" && (
                <label className="block text-sm font-medium">
                  {t("contracts.card.execution.providerRef")}
                  <input
                    value={providerReference}
                    onChange={(event) => setProviderReference(event.target.value)}
                    maxLength={255}
                    className="mt-2 h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
                  />
                </label>
              )}
            </div>
            <Button
              type="button"
              disabled={busy || (!executedFile && !executedFileId)}
              onClick={() => void handleRecordExecution()}
              className="mt-4 rounded-full"
              leftIcon={<Upload className="size-4" />}
            >
              {upload.isPending
                ? t("contracts.card.execution.uploading")
                : t("contracts.card.execution.submit")}
            </Button>
          </div>
        )}

      {canManage &&
        (contract.status === "PENDING_SIGNATURE" ||
          (contract.status === "SIGNED" &&
            (contract.signature_method === "IN_APP_SIGNATURE" ||
              (contract.signature_method === "PAPER_SCAN" &&
                Boolean(contract.signed_file_id))) &&
            contract.start_date > today)) && (
          <div className="mt-4 border-t border-slate-200 pt-4">
            <label className="block text-sm font-medium">
              {t("contracts.card.execution.cancelReason")}
              <input
                value={cancelReason}
                onChange={(event) => setCancelReason(event.target.value)}
                minLength={5}
                maxLength={2000}
                className="mt-2 h-10 w-full rounded-lg border border-slate-300 px-3"
              />
            </label>
            {contract.signature_method === "EXTERNAL_ESIGN" && (
              <label className="mt-3 flex items-start gap-2 text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={externalHandoffCancelled}
                  onChange={(event) => setExternalHandoffCancelled(event.target.checked)}
                  className="mt-1"
                />
                {t("contracts.card.execution.envelopeCancelled")}
              </label>
            )}
            <Button
              type="button"
              variant="outline"
              disabled={
                busy ||
                cancelReason.trim().length < 5 ||
                (contract.signature_method === "EXTERNAL_ESIGN" && !externalHandoffCancelled)
              }
              onClick={() => cancelMutation.mutate()}
              className="mt-3 rounded-full"
            >
              {t("contracts.card.execution.cancelButton")}
            </Button>
          </div>
        )}

      {contract.status === "SIGNED" && (
        <div className="mt-5 flex flex-wrap items-center gap-3">
          {canManage &&
            (contract.start_date <= today ? (
              <Button
                type="button"
                disabled={busy}
                onClick={() => activateMutation.mutate()}
                className="rounded-full"
              >
                {t("contracts.card.activate")}
              </Button>
            ) : (
              <p className="text-sm text-slate-600">
                {t("contracts.card.activateFrom", {
                  date: fmt.date(contract.start_date),
                })}
              </p>
            ))}
          {canDownload && contract.signed_file_id && (
            <a
              className="text-sm font-semibold text-[#123b70] hover:text-[#b85e15]"
              href={contractFileUrl(contract.signed_file_id)}
              target="_blank"
              rel="noreferrer"
            >
              {t("contracts.card.downloadSigned")}
            </a>
          )}
        </div>
      )}

      {canManage && (contract.status === "ACTIVE" || contract.status === "ENDING_SOON") && (
        <div className="mt-5 space-y-3">
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              disabled={busy}
              onClick={() => setShowRenewal((visible) => !visible)}
              className="rounded-full"
              leftIcon={<RefreshCw className="size-4" />}
            >
              {t("contracts.card.renew")}
            </Button>
            {contract.end_date && contract.end_date < today && (
              <Button
                type="button"
                variant="outline"
                disabled={busy}
                onClick={() => endMutation.mutate()}
                className="rounded-full"
              >
                {t("contracts.card.markExpired")}
              </Button>
            )}
          </div>
          {showRenewal && (
            <div className="grid gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-3">
              <VietnameseDateField
                label={t("contracts.card.startDate")}
                value={renewalStart}
                onChange={setRenewalStart}
                required
              />
              <VietnameseDateField
                label={t("contracts.card.draft.endDate")}
                value={renewalEnd}
                onChange={setRenewalEnd}
                min={renewalStart || undefined}
              />
              <FormattedNumberInput
                label={t("contracts.card.renewalRent")}
                value={renewalRent}
                onValueChange={setRenewalRent}
                min={1}
                step={100_000}
                suffix="₫"
              />
              <Button
                type="button"
                disabled={busy || !renewalStart}
                onClick={() => renewMutation.mutate()}
                className="rounded-full sm:col-span-3"
              >
                {t("contracts.card.renewalSubmit")}
              </Button>
            </div>
          )}
          <label className="block text-sm font-medium">
            {t("contracts.card.terminationReason")}
            <textarea
              value={terminationReason}
              onChange={(event) => setTerminationReason(event.target.value)}
              minLength={5}
              maxLength={2000}
              rows={2}
              className="mt-2 w-full rounded-xl border border-slate-300 p-3 text-sm"
              placeholder={t("contracts.card.terminationReasonPlaceholder")}
            />
          </label>
          <Button
            type="button"
            variant="outline"
            disabled={busy || terminationReason.trim().length < 5}
            onClick={() => terminateMutation.mutate()}
            className="rounded-full border-[#d7a9a0] text-[#9b3f31] hover:bg-[#fbefec]"
          >
            {t("contracts.card.terminate")}
          </Button>
        </div>
      )}
    </article>
  );
}

export default function ContractsPage() {
  const t = useTranslations("contracts");
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const queryClient = useQueryClient();
  const user = useAuthStore((state) => state.user);
  const roles = useAuthStore((state) => state.user?.roles ?? []);
  const isAdmin = roles.includes("admin");
  const canManage = !isAdmin && roles.includes("owner");
  const canDownload = isAdmin || canManage || roles.includes("tenant");
  const isTenantWorkspace = pathname.startsWith("/tenant/");
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState<ContractStatus | "">(() => {
    const param = searchParams.get("status");
    return param && Object.hasOwn(statusLabelKeys, param) ? (param as ContractStatus) : "";
  });
  const [expiringDays] = useState<number | null>(() => {
    const param = searchParams.get("expiring_within_days");
    if (!param || !/^\d{1,3}$/.test(param)) return null;
    const parsed = Number.parseInt(param, 10);
    return parsed >= 1 && parsed <= 365 ? parsed : null;
  });
  const [propertyId, setPropertyId] = useState(() => searchParams.get("property_id") ?? "");
  const [roomId, setRoomId] = useState(() => searchParams.get("room_id") ?? "");
  const [residentId, setResidentId] = useState(() => searchParams.get("resident_id") ?? "");
  const [startDate, setStartDate] = useState(
    () => searchParams.get("start_date") ?? vietnamDateString(),
  );
  const [endDate, setEndDate] = useState("");
  const [monthlyRent, setMonthlyRent] = useState<number>();
  const [depositAmount, setDepositAmount] = useState<number | undefined>(0);
  const [paymentDay, setPaymentDay] = useState("5");
  const [contractTypeId, setContractTypeId] = useState("");
  const [createdContractId, setCreatedContractId] = useState<string | null>(null);
  const isInquiryHandoff = Boolean(
    searchParams.get("property_id") &&
    searchParams.get("room_id") &&
    searchParams.get("resident_id"),
  );

  const properties = useGetProperties(
    { page: 1, pageSize: 100, status: "ACTIVE" },
    { query: { enabled: canManage } },
  );
  const propertyDirectory = useGetProperties(
    { page: 1, pageSize: 100 },
    { query: { enabled: isAdmin || canManage, staleTime: 60_000 } },
  );
  const ownerDirectory = useGetOwnerDirectory(
    { page: 1, pageSize: 100 },
    { query: { enabled: isAdmin, staleTime: 60_000 } },
  );
  const rooms = useGetRooms(
    { page: 1, pageSize: 100, property_id: propertyId || undefined },
    { query: { enabled: canManage } },
  );
  // Annex templates (handover, extension, termination…) are printed from a contract, not chosen as its type.
  const contractTypes = useGetContractTypes(
    { page: 1, pageSize: 100 },
    { query: { enabled: canManage, staleTime: 300_000 } },
  );
  const contractTypeOptions = (contractTypes.data?.data?.rows ?? []).filter(
    (type) => (type.default_rules as { kind?: string } | null)?.kind !== "ANNEX",
  );
  const residents = useResidents(
    {
      page: 1,
      pageSize: 100,
      property_id: propertyId || undefined,
    },
    canManage,
  );
  const contracts = useContracts({
    page,
    pageSize: 20,
    ...(propertyId ? { property_id: propertyId } : {}),
    ...(status ? { status } : {}),
    ...(expiringDays ? { expiring_within_days: expiringDays } : {}),
  });
  const selectedRoom = (rooms.data?.data?.rows ?? []).find((room) => room.id === roomId);
  const resolvedMonthlyRent =
    monthlyRent ?? (selectedRoom ? Number(selectedRoom.monthly_rent) : undefined);
  const createMutation = useMutation({
    mutationFn: () =>
      createContractDraft({
        property_id: propertyId,
        room_id: roomId,
        resident_id: residentId,
        start_date: startDate,
        end_date: endDate || null,
        monthly_rent: resolvedMonthlyRent ?? 0,
        deposit_amount: depositAmount ?? 0,
        payment_day: Number(paymentDay),
        contract_type_id: contractTypeId || null,
      }),
    onSuccess: async (response) => {
      const contractId = response.data?.id ?? null;
      setCreatedContractId(contractId);
      toast.success(t("contracts.page.createSuccess"));
      setPage(1);
      await queryClient.invalidateQueries({ queryKey: ["/api/v1/contracts"] });
    },
    onError: (error: unknown) => toast.apiError(error, t("contracts.page.createError")),
  });

  const propertyOptions = useMemo(
    () => properties.data?.data?.rows ?? [],
    [properties.data?.data?.rows],
  );
  const roomOptions = useMemo(
    () => [...(rooms.data?.data?.rows ?? [])].sort(compareRooms),
    [rooms.data?.data?.rows],
  );
  const residentOptions = useMemo(
    () => residents.data?.data?.rows ?? [],
    [residents.data?.data?.rows],
  );
  const roomLabels = useMemo(
    () => new Map(roomOptions.map((room) => [room.id, `${room.name} · ${room.code}`])),
    [roomOptions],
  );
  const residentLabels = useMemo(
    () => new Map(residentOptions.map((resident) => [resident.id, resident.full_name])),
    [residentOptions],
  );

  const canCreate = Boolean(
    propertyId &&
    roomId &&
    residentId &&
    (resolvedMonthlyRent ?? 0) > 0 &&
    startDate &&
    (!endDate || endDate >= startDate),
  );
  const rows = useMemo(() => contracts.data?.data?.rows ?? [], [contracts.data?.data?.rows]);
  const total = contracts.data?.data?.count ?? 0;
  const pageSize = contracts.data?.data?.pageSize ?? 20;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  // Placement names returned by the contract API itself — keeps tenant labels
  // meaningful without access to the owner-only property/room directories.
  const summaryLabels = useMemo(() => {
    const properties = new Map<string, string>();
    const rooms = new Map<string, string>();
    for (const row of rows) {
      if (row.property_summary?.name)
        properties.set(row.property_id, row.property_summary.name);
      if (row.room_summary?.name) rooms.set(row.room_id, row.room_summary.name);
    }
    return { properties, rooms };
  }, [rows]);

  useEffect(() => {
    if (!createdContractId || !rows.some((contract) => contract.id === createdContractId))
      return;
    requestAnimationFrame(() =>
      document
        .getElementById(`contract-${createdContractId}`)
        ?.scrollIntoView({ behavior: "smooth", block: "center" }),
    );
  }, [createdContractId, rows]);
  const propertyLabel = useMemo(
    () => new Map(propertyOptions.map((property) => [property.id, property.name])),
    [propertyOptions],
  );
  const propertyDirectoryById = useMemo(
    () =>
      new Map(
        (propertyDirectory.data?.data?.rows ?? []).map((property) => [property.id, property]),
      ),
    [propertyDirectory.data?.data?.rows],
  );
  const ownerLabels = useMemo(
    () =>
      new Map(
        (ownerDirectory.data?.data?.rows ?? []).map((owner) => [
          owner.user_id,
          {
            name:
              [owner.first_name, owner.last_name].filter(Boolean).join(" ") ||
              owner.username ||
              t("contracts.page.ownerUnnamed"),
            email: owner.email,
          },
        ]),
      ),
    [ownerDirectory.data?.data?.rows, t],
  );
  const ownerGroups = useMemo(() => {
    const grouped = new Map<
      string,
      {
        ownerName: string;
        ownerEmail?: string;
        properties: Map<string, { name: string; contracts: ContractRecord[] }>;
      }
    >();

    for (const contract of rows) {
      const property = propertyDirectoryById.get(contract.property_id);
      const ownerId = isAdmin ? (property?.owner_id ?? "unknown-owner") : "current-owner";
      const owner = ownerLabels.get(ownerId);
      const ownerGroup = grouped.get(ownerId) ?? {
        ownerName: isAdmin
          ? (owner?.name ?? t("contracts.page.ownerUnknown"))
          : t("contracts.page.ownerListTitle"),
        ...(owner?.email ? { ownerEmail: owner.email } : {}),
        properties: new Map(),
      };
      const propertyGroup = ownerGroup.properties.get(contract.property_id) ?? {
        name:
          property?.name ??
          propertyLabel.get(contract.property_id) ??
          summaryLabels.properties.get(contract.property_id) ??
          t("contracts.page.propertyIdFallback", { id: contract.property_id.slice(0, 8) }),
        contracts: [],
      };
      propertyGroup.contracts.push(contract);
      ownerGroup.properties.set(contract.property_id, propertyGroup);
      grouped.set(ownerId, ownerGroup);
    }

    return [...grouped.entries()].sort((left, right) =>
      left[1].ownerName.localeCompare(right[1].ownerName, "vi"),
    );
  }, [isAdmin, ownerLabels, propertyDirectoryById, propertyLabel, rows, summaryLabels, t]);

  const contractFilters = filterValues.map((item) => ({
    value: item.value,
    label: item.labelKey ? t(item.labelKey) : t("contracts.page.statusAll"),
  }));

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={isTenantWorkspace ? t("contracts.page.tenantTitle") : t("contracts.page.title")}
        description={
          isTenantWorkspace
            ? t("contracts.page.tenantDescription")
            : t("contracts.page.ownerDescription")
        }
      />

      {canManage && (
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex items-start gap-3">
            <span className="flex size-10 items-center justify-center rounded-xl bg-[#edf3fb] text-[#123b70]">
              <Plus className="size-5" />
            </span>
            <div>
              <h2 className="text-lg font-semibold">
                {isInquiryHandoff
                  ? t("contracts.page.createInquiryTitle")
                  : t("contracts.page.createTitle")}
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                {isInquiryHandoff
                  ? t("contracts.page.createInquiryDescription")
                  : t("contracts.page.createDescription")}
              </p>
            </div>
          </div>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              createMutation.mutate();
            }}
            className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3"
          >
            <label className="text-sm font-medium">
              {t("contracts.page.property")}
              <select
                required
                value={propertyId}
                onChange={(event) => {
                  setPropertyId(event.target.value);
                  setRoomId("");
                  setResidentId("");
                }}
                className="mt-2 h-11 w-full rounded-lg border border-slate-300 bg-white px-3"
              >
                <option value="">{t("contracts.page.propertyPlaceholder")}</option>
                {propertyOptions.map((property) => (
                  <option key={property.id} value={property.id}>
                    {property.name} · {property.address_line}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-sm font-medium">
              {t("contracts.page.room")}
              <select
                required
                disabled={!propertyId}
                value={roomId}
                onChange={(event) => {
                  const nextRoomId = event.target.value;
                  setRoomId(nextRoomId);
                  const room = roomOptions.find((item) => item.id === nextRoomId);
                  setMonthlyRent(room ? Number(room.monthly_rent) : undefined);
                }}
                className="mt-2 h-11 w-full rounded-lg border border-slate-300 bg-white px-3"
              >
                <option value="">{t("contracts.page.roomPlaceholder")}</option>
                {roomId && !roomOptions.some((room) => room.id === roomId) ? (
                  <option value={roomId}>{t("contracts.page.roomFromInquiry")}</option>
                ) : null}
                {roomOptions.map((room) => {
                  const roomStatusKey = roomStatusLabelKey(room.status);
                  return (
                    <option
                      key={room.id}
                      value={room.id}
                      disabled={room.status === "OCCUPIED"}
                    >
                      {t("contracts.page.roomOption", {
                        floor: room.floor ?? 1,
                        name: room.name,
                        code: room.code,
                      })}
                      {room.status !== "VACANT" && roomStatusKey
                        ? ` — ${t(roomStatusKey)}`
                        : ""}
                    </option>
                  );
                })}
              </select>
            </label>
            <label className="text-sm font-medium">
              {t("contracts.page.resident")}
              <select
                required
                disabled={!propertyId}
                value={residentId}
                onChange={(event) => setResidentId(event.target.value)}
                className="mt-2 h-11 w-full rounded-lg border border-slate-300 bg-white px-3"
              >
                <option value="">{t("contracts.page.residentPlaceholder")}</option>
                {residentId &&
                !residentOptions.some((resident) => resident.id === residentId) ? (
                  <option value={residentId}>{t("contracts.page.residentFromInquiry")}</option>
                ) : null}
                {residentOptions.map((resident) => (
                  <option key={resident.id} value={resident.id}>
                    {resident.full_name}
                    {resident.phone ? ` · ${resident.phone}` : ""}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-sm font-medium">
              {t("contracts.page.contractType")}
              <select
                value={contractTypeId}
                onChange={(event) => setContractTypeId(event.target.value)}
                className="mt-2 h-11 w-full rounded-lg border border-slate-300 bg-white px-3"
              >
                <option value="">{t("contracts.page.contractTypeDefault")}</option>
                {contractTypeOptions.map((type) => (
                  <option key={type.id} value={type.id}>
                    {type.name_vi}
                  </option>
                ))}
              </select>
            </label>
            <FormattedNumberInput
              label={t("contracts.page.rent")}
              min={1}
              step={100_000}
              suffix="₫"
              value={resolvedMonthlyRent}
              onValueChange={setMonthlyRent}
            />
            <FormattedNumberInput
              label={t("contracts.page.deposit")}
              min={0}
              step={100_000}
              suffix="₫"
              value={depositAmount}
              onValueChange={setDepositAmount}
            />
            <Input
              label={t("contracts.page.paymentDay")}
              type="number"
              min="1"
              max="31"
              required
              value={paymentDay}
              onChange={(event) => setPaymentDay(event.target.value)}
            />
            <VietnameseDateField
              label={t("contracts.page.startDate")}
              value={startDate}
              onChange={setStartDate}
              required
            />
            <VietnameseDateField
              label={t("contracts.page.endDateOptional")}
              value={endDate}
              onChange={setEndDate}
              min={startDate || undefined}
            />
            <div className="flex items-end">
              <Button
                type="submit"
                disabled={!canCreate || createMutation.isPending}
                className="min-h-11 w-full rounded-full"
                leftIcon={<FileSignature className="size-4" />}
              >
                {createMutation.isPending
                  ? t("contracts.page.creating")
                  : isInquiryHandoff
                    ? t("contracts.page.createAndAssign")
                    : t("contracts.page.createDraft")}
              </Button>
            </div>
          </form>
        </section>
      )}

      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold">{t("contracts.page.listTitle")}</h2>
            <p className="mt-1 text-sm text-slate-500">
              {propertyId
                ? t("contracts.page.filteringBy", {
                    name:
                      propertyLabel.get(propertyId) ?? t("contracts.page.propertyFallback"),
                  })
                : t("contracts.page.listDescription")}
              {expiringDays
                ? ` ${t("contracts.page.expiringWithin", { days: expiringDays })}`
                : ""}
            </p>
          </div>
          <label className="flex items-center gap-2 text-sm text-slate-600">
            <CalendarDays className="size-4" />
            <select
              value={propertyId}
              onChange={(event) => {
                setPropertyId(event.target.value);
                setRoomId("");
                setResidentId("");
                setPage(1);
              }}
              className="h-10 rounded-lg border border-slate-300 bg-white px-3"
            >
              <option value="">{t("contracts.page.allProperties")}</option>
              {propertyOptions.map((property) => (
                <option key={property.id} value={property.id}>
                  {property.name}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div
          className="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm sm:p-4"
          role="group"
          aria-label={t("contracts.page.statusFilterAria")}
        >
          <p className="mb-3 text-xs font-semibold tracking-wide text-slate-500 uppercase">
            {t("contracts.page.statusFilterLabel")}
          </p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
            {(isAdmin || canManage
              ? contractFilters
              : contractFilters.filter(
                  (item) => item.value !== "DRAFT" && item.value !== "ARCHIVED",
                )
            ).map((item) => (
              <button
                key={item.value || "ALL"}
                type="button"
                aria-pressed={status === item.value}
                onClick={() => {
                  setStatus(item.value);
                  setPage(1);
                }}
                className={`min-h-10 rounded-lg border px-3 py-2 text-sm font-medium transition ${status === item.value ? "border-[#123b70] bg-[#123b70] text-white shadow-sm" : "border-slate-200 bg-slate-50 text-slate-700 hover:border-[#123b70] hover:bg-white"}`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
        <div className="min-h-[24rem]">
          {contracts.isLoading ? (
            <div
              className="min-h-[24rem] animate-pulse rounded-2xl border border-slate-200 bg-slate-100"
              aria-label={t("contracts.page.loadingAria")}
            />
          ) : contracts.isError ? (
            <p
              role="alert"
              className="min-h-[24rem] rounded-xl border border-red-200 bg-white p-5 text-sm text-red-700"
            >
              {t("contracts.page.loadError")}
            </p>
          ) : rows.length === 0 ? (
            <div className="flex min-h-[24rem] items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-600">
              {t("contracts.page.empty")}
            </div>
          ) : (
            <div className="space-y-4">
              {ownerGroups.map(([ownerId, ownerGroup]) => (
                <section
                  key={ownerId}
                  className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:p-5"
                >
                  <header className="flex flex-wrap items-baseline justify-between gap-2">
                    <div>
                      <h3 className="font-semibold text-slate-900">
                        {isAdmin ? ownerGroup.ownerName : t("contracts.page.yourContracts")}
                      </h3>
                      {isAdmin && ownerGroup.ownerEmail ? (
                        <p className="text-sm text-slate-500">{ownerGroup.ownerEmail}</p>
                      ) : null}
                    </div>
                    <span className="text-xs text-slate-500">
                      {t("contracts.page.contractCount", {
                        count: Array.from(ownerGroup.properties.values()).reduce(
                          (count, property) => count + property.contracts.length,
                          0,
                        ),
                      })}
                    </span>
                  </header>
                  {[...ownerGroup.properties.entries()].map(
                    ([groupPropertyId, propertyGroup]) => (
                      <div
                        key={groupPropertyId}
                        className="space-y-3 rounded-xl bg-white p-3 sm:p-4"
                      >
                        <h4 className="border-b border-slate-100 pb-2 text-sm font-medium text-slate-700">
                          {propertyGroup.name}
                        </h4>
                        {propertyGroup.contracts.map((contract) => (
                          <ContractActionCard
                            key={contract.id}
                            contract={contract}
                            canManage={canManage}
                            canDownload={canDownload}
                            highlighted={createdContractId === contract.id}
                            roomLabel={
                              roomLabels.get(contract.room_id) ??
                              summaryLabels.rooms.get(contract.room_id)
                            }
                            residentLabel={
                              residentLabels.get(contract.resident_id) ??
                              (canManage ? undefined : user?.fullName)
                            }
                          />
                        ))}
                      </div>
                    ),
                  )}
                </section>
              ))}
              {totalPages > 1 ? (
                <Pagination
                  meta={{ page, pageSize, total, totalPages }}
                  onPageChange={setPage}
                />
              ) : null}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
