"use client";

import { useState, use } from "react";
import { ArrowLeft, Check, X } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Link, useRouter } from "@/i18n/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Spinner } from "@/components/ui";
import { AlertBanner } from "@/components/ui/alert-banner";
import {
  useGetRoomCheckoutRequest,
  useApproveRoomCheckoutRequest,
  useRejectRoomCheckoutRequest,
} from "@/api/endpoints/room-checkout-requests";
import { toast } from "@/lib/utils/toast";
import { useFormat } from "@/lib/i18n/use-format";

const statusLabelKeys: Record<string, string> = {
  pending: "checkout.detail.statuses.pending",
  approved: "checkout.detail.statuses.approved",
  rejected: "checkout.detail.statuses.rejected",
};

const statusVariants: Record<string, "warning" | "success" | "danger" | "default"> = {
  pending: "warning",
  approved: "success",
  rejected: "danger",
};

export default function RoomCheckoutRequestDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const t = useTranslations("contracts");
  const fmt = useFormat();
  const locale = useLocale();
  const router = useRouter();
  const queryClient = useQueryClient();

  const { data: responseData, isLoading, isError } = useGetRoomCheckoutRequest(id);
  const request = responseData?.data;

  const [approveOpen, setApproveOpen] = useState(false);
  const [rejectOpen, setRejectOpen] = useState(false);
  const [reviewReason, setReviewReason] = useState("");
  const [moveOutAt, setMoveOutAt] = useState("");

  const approveMutation = useApproveRoomCheckoutRequest({
    mutation: {
      onSuccess: async () => {
        toast.success(t("checkout.detail.messages.approveSuccess"));
        await queryClient.invalidateQueries({
          queryKey: [`/api/v1/room-checkout-requests`],
        });
        await queryClient.invalidateQueries({
          queryKey: [`/api/v1/room-checkout-requests/${id}`],
        });
        await queryClient.invalidateQueries({
          queryKey: [`/api/v1/dashboard/summary`],
        });
        setApproveOpen(false);
        router.push("/room-checkout-requests");
      },
      onError: (error: unknown) => {
        toast.apiError(error, t("checkout.detail.messages.approveError"));
      },
    },
  });

  const rejectMutation = useRejectRoomCheckoutRequest({
    mutation: {
      onSuccess: async () => {
        toast.success(t("checkout.detail.messages.rejectSuccess"));
        await queryClient.invalidateQueries({
          queryKey: [`/api/v1/room-checkout-requests`],
        });
        await queryClient.invalidateQueries({
          queryKey: [`/api/v1/room-checkout-requests/${id}`],
        });
        setRejectOpen(false);
        router.push("/room-checkout-requests");
      },
      onError: (error: unknown) => {
        toast.apiError(error, t("checkout.detail.messages.rejectError"));
      },
    },
  });

  const handleApprove = () => {
    approveMutation.mutate({
      id,
      data: {
        review_reason: reviewReason || null,
        ...(moveOutAt ? { move_out_at: new Date(moveOutAt).toISOString() } : {}),
      },
    });
  };

  const handleReject = () => {
    if (!reviewReason.trim()) {
      toast.error(t("checkout.detail.messages.rejectReasonRequired"));
      return;
    }
    rejectMutation.mutate({
      id,
      data: {
        review_reason: reviewReason,
      },
    });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Spinner />
      </div>
    );
  }

  if (isError || !request) {
    return (
      <AlertBanner
        variant="error"
        title={t("checkout.detail.notFound")}
        description={t("checkout.detail.notFoundDescription")}
      />
    );
  }

  const isPending = request.status === "pending";

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t("checkout.detail.title")}
        description={t("checkout.detail.description", { id })}
        actions={
          <Link href="/room-checkout-requests">
            <Button variant="outline" leftIcon={<ArrowLeft className="h-4 w-4" />}>
              {t("checkout.detail.back")}
            </Button>
          </Link>
        }
      />

      {/* Status banner */}
      <div className="flex items-center gap-3">
        <Badge variant={statusVariants[request.status] ?? "default"}>
          {request.status in statusLabelKeys
            ? t(statusLabelKeys[request.status])
            : request.status}
        </Badge>
        <span className="text-sm" style={{ color: "var(--text-muted)" }}>
          {t("checkout.detail.createdAt", { dateTime: fmt.dateTime(request.created_at) })}
        </span>
      </div>

      {/* Resident info */}
      <Card>
        <CardHeader>
          <CardTitle>{t("checkout.detail.residentInfo")}</CardTitle>
        </CardHeader>
        <CardContent className="mt-4">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <InfoField
              label={t("checkout.detail.resident.fullName")}
              value={request.resident.full_name}
            />
            <InfoField
              label={t("checkout.detail.resident.email")}
              value={request.resident.email}
            />
            <InfoField
              label={t("checkout.detail.resident.phone")}
              value={request.resident.phone}
            />
            <InfoField
              label={t("checkout.detail.resident.idCard")}
              value={request.resident.id_card}
            />
            <InfoField
              label={t("checkout.detail.resident.status")}
              value={
                request.resident.status === "active"
                  ? t("checkout.detail.resident.statusActive")
                  : t("checkout.detail.resident.statusInactive")
              }
            />
            <InfoField
              label={t("checkout.detail.resident.nationality")}
              value={request.resident.nationality}
            />
          </div>
        </CardContent>
      </Card>

      {/* Request info */}
      <Card>
        <CardHeader>
          <CardTitle>{t("checkout.detail.requestInfo")}</CardTitle>
        </CardHeader>
        <CardContent className="mt-4 space-y-4">
          <div>
            <p className="mb-1 text-sm font-medium" style={{ color: "var(--text-muted)" }}>
              {t("checkout.detail.reason")}
            </p>
            <p style={{ color: "var(--text-primary)" }}>{request.request_reason}</p>
          </div>
          {request.request_note && (
            <div>
              <p className="mb-1 text-sm font-medium" style={{ color: "var(--text-muted)" }}>
                {t("checkout.detail.note")}
              </p>
              <p style={{ color: "var(--text-primary)" }}>{request.request_note}</p>
            </div>
          )}
          <div className="grid gap-4 sm:grid-cols-2">
            <InfoField
              label={t("checkout.detail.requestedDate")}
              value={
                request.requested_move_out_at
                  ? fmt.dateTime(request.requested_move_out_at)
                  : "—"
              }
            />
            <InfoField
              label={t("checkout.detail.actualDate")}
              value={
                request.actual_move_out_at ? fmt.dateTime(request.actual_move_out_at) : "—"
              }
            />
          </div>
          {request.review_reason && (
            <div>
              <p className="mb-1 text-sm font-medium" style={{ color: "var(--text-muted)" }}>
                {t("checkout.detail.adminNote")}
              </p>
              <p style={{ color: "var(--text-primary)" }}>{request.review_reason}</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Stays */}
      <Card>
        <CardHeader>
          <CardTitle>
            {t("checkout.detail.staysTitle", { count: request.stays.length })}
          </CardTitle>
        </CardHeader>
        <CardContent className="mt-4">
          <div className="flex flex-col gap-4">
            {request.stays.map((stay) => {
              const loc = stay.location_snapshot;
              return (
                <div
                  key={stay.resident_stay_id}
                  className="rounded-lg border p-4"
                  style={{ borderColor: "var(--border-subtle)" }}
                >
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    <InfoField
                      label={t("checkout.detail.stay.building")}
                      value={loc.building.name}
                    />
                    <InfoField
                      label={t("checkout.detail.stay.apartment")}
                      value={loc.apartment.name}
                    />
                    <InfoField label={t("checkout.detail.stay.room")} value={loc.room.name} />
                    <InfoField label={t("checkout.detail.stay.bed")} value={loc.bed.name} />
                  </div>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    <InfoField
                      label={t("checkout.detail.stay.moveIn")}
                      value={fmt.date(stay.move_in_at)}
                    />
                    <InfoField
                      label={t("checkout.detail.stay.moveOut")}
                      value={stay.move_out_at ? fmt.date(stay.move_out_at) : "—"}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Residence record */}
      {request.residence_record && (
        <Card>
          <CardHeader>
            <CardTitle>{t("checkout.detail.residenceRecordTitle")}</CardTitle>
          </CardHeader>
          <CardContent className="mt-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <InfoField
                label={t("checkout.detail.residenceRecord.code")}
                value={request.residence_record.record_code ?? "—"}
              />
              <InfoField
                label={t("checkout.detail.residenceRecord.status")}
                value={request.residence_record.status}
              />
            </div>
          </CardContent>
        </Card>
      )}

      {/* Contracts */}
      {request.contracts.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>
              {t("checkout.detail.contractsTitle", { count: request.contracts.length })}
            </CardTitle>
          </CardHeader>
          <CardContent className="mt-4">
            <div className="flex flex-col gap-4">
              {request.contracts.map((contract) => (
                <div
                  key={contract.id}
                  className="rounded-lg border p-4"
                  style={{ borderColor: "var(--border-subtle)" }}
                >
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    <InfoField
                      label={t("checkout.detail.contract.number")}
                      value={contract.contract_number}
                    />
                    <InfoField
                      label={t("checkout.detail.contract.name")}
                      value={contract.contract_name ?? "—"}
                    />
                    <InfoField
                      label={t("checkout.detail.contract.type")}
                      value={
                        contract.contract_type
                          ? locale === "vi"
                            ? contract.contract_type.name_vi
                            : contract.contract_type.name_en || contract.contract_type.name_vi
                          : "—"
                      }
                    />
                    <InfoField
                      label={t("checkout.detail.contract.rent")}
                      value={contract.rent_amount ? fmt.vnd(contract.rent_amount) : "—"}
                    />
                    <InfoField
                      label={t("checkout.detail.contract.deposit")}
                      value={contract.deposit_amount ? fmt.vnd(contract.deposit_amount) : "—"}
                    />
                    <InfoField
                      label={t("checkout.detail.contract.status")}
                      value={contract.status ?? "—"}
                    />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Approve / Reject actions */}
      {isPending && (
        <Card>
          <CardHeader>
            <CardTitle>{t("checkout.detail.actions.title")}</CardTitle>
          </CardHeader>
          <CardContent className="mt-4 space-y-4">
            {!approveOpen && !rejectOpen && (
              <div className="flex gap-3">
                <Button
                  onClick={() => {
                    setApproveOpen(true);
                    setRejectOpen(false);
                    setReviewReason("");
                    setMoveOutAt("");
                  }}
                  variant="primary"
                  leftIcon={<Check className="h-4 w-4" />}
                >
                  {t("checkout.detail.actions.approve")}
                </Button>
                <Button
                  onClick={() => {
                    setRejectOpen(true);
                    setApproveOpen(false);
                    setReviewReason("");
                  }}
                  variant="outline"
                  leftIcon={<X className="h-4 w-4" />}
                >
                  {t("checkout.detail.actions.reject")}
                </Button>
              </div>
            )}

            {approveOpen && (
              <div className="space-y-4">
                <div>
                  <label
                    className="mb-2 block text-sm font-medium"
                    style={{ color: "var(--text-muted)" }}
                  >
                    {t("checkout.detail.actions.adminNoteOptional")}
                  </label>
                  <Textarea
                    value={reviewReason}
                    onChange={(e) => setReviewReason(e.target.value)}
                    placeholder={t("checkout.detail.actions.approveNotePlaceholder")}
                    rows={3}
                  />
                </div>
                <div>
                  <label
                    className="mb-2 block text-sm font-medium"
                    style={{ color: "var(--text-muted)" }}
                  >
                    {t("checkout.detail.actions.actualMoveOut")}
                  </label>
                  <Input
                    type="datetime-local"
                    value={moveOutAt}
                    onChange={(e) => setMoveOutAt(e.target.value)}
                  />
                </div>
                <div className="flex gap-3">
                  <Button
                    onClick={handleApprove}
                    loading={approveMutation.isPending}
                    leftIcon={<Check className="h-4 w-4" />}
                  >
                    {t("checkout.detail.actions.confirmApprove")}
                  </Button>
                  <Button variant="outline" onClick={() => setApproveOpen(false)}>
                    {t("checkout.detail.actions.cancel")}
                  </Button>
                </div>
              </div>
            )}

            {rejectOpen && (
              <div className="space-y-4">
                <div>
                  <label
                    className="mb-2 block text-sm font-medium"
                    style={{ color: "var(--text-muted)" }}
                  >
                    {t("checkout.detail.actions.rejectReason")}{" "}
                    <span className="text-red-500">*</span>
                  </label>
                  <Textarea
                    value={reviewReason}
                    onChange={(e) => setReviewReason(e.target.value)}
                    placeholder={t("checkout.detail.actions.rejectNotePlaceholder")}
                    rows={3}
                  />
                </div>
                <div className="flex gap-3">
                  <Button
                    onClick={handleReject}
                    loading={rejectMutation.isPending}
                    leftIcon={<X className="h-4 w-4" />}
                  >
                    {t("checkout.detail.actions.confirmReject")}
                  </Button>
                  <Button variant="outline" onClick={() => setRejectOpen(false)}>
                    {t("checkout.detail.actions.cancel")}
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function InfoField({ label, value }: { label: string; value: string | null | undefined }) {
  return (
    <div>
      <p className="mb-0.5 text-xs font-medium" style={{ color: "var(--text-muted)" }}>
        {label}
      </p>
      <p className="text-sm" style={{ color: "var(--text-primary)" }}>
        {value || "—"}
      </p>
    </div>
  );
}
