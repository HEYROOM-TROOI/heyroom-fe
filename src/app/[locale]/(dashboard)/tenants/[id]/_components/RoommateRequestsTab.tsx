"use client";

import { useState } from "react";
import { UserPlus, Check, X, LogIn, Clock, User, Phone, Calendar, Heart } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Spinner } from "@/components/ui";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { useFormat } from "@/lib/i18n/use-format";
import { toast } from "@/lib/utils/toast";
import { useQueryClient } from "@tanstack/react-query";
import {
  useCreateRoommateRequest,
  useGetResidentRoommateRequests,
  useApproveRoommateRequest,
  useRejectRoommateRequest,
  useCheckInRoommateRequest,
} from "@/api/endpoints/roommate-requests";

const STATUS_LABEL_KEYS: Record<string, string> = {
  pending: "roommates.statuses.pending",
  approved: "roommates.statuses.approved",
  rejected: "roommates.statuses.rejected",
};

const STATUS_VARIANTS: Record<string, "default" | "warning" | "success" | "danger"> = {
  pending: "warning",
  approved: "success",
  rejected: "danger",
};

/**
 * Relationship options are stored on the API as-is (free-text values), so the
 * displayed option text is also the submitted data — kept out of t().
 */
const RELATIONSHIP_OPTIONS = [
  "Anh/chị em",
  "Vợ/chồng",
  "Cha/mẹ",
  "Con cái",
  "Người thân",
  "Khác",
];

const STAY_TYPE_OPTIONS: { labelKey: string; value: string }[] = [
  { labelKey: "roommates.checkInDialog.stayTypeOptions.permanent", value: "permanent" },
  { labelKey: "roommates.checkInDialog.stayTypeOptions.temporary", value: "temporary" },
  { labelKey: "roommates.checkInDialog.stayTypeOptions.maintenance", value: "maintenance" },
  { labelKey: "roommates.checkInDialog.stayTypeOptions.quarantine", value: "quarantine" },
  { labelKey: "roommates.checkInDialog.stayTypeOptions.guest", value: "guest" },
];

interface RoommateRequestsTabProps {
  residentId: string;
}

export function RoommateRequestsTab({ residentId }: RoommateRequestsTabProps) {
  const t = useTranslations("tenants");
  const fmt = useFormat();
  const [createOpen, setCreateOpen] = useState(false);
  const [rejectId, setRejectId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [checkInId, setCheckInId] = useState<string | null>(null);
  const [checkInMode, setCheckInMode] = useState<"bed" | "room" | "current">("current");
  const [bedId, setBedId] = useState("");
  const [roomId, setRoomId] = useState("");
  const [stayType, setStayType] = useState("permanent");
  const queryClient = useQueryClient();

  const { data: requestsData, isLoading } = useGetResidentRoommateRequests(
    residentId,
    undefined,
    { query: {} },
  );

  const createMutation = useCreateRoommateRequest({
    mutation: {
      onSuccess: () => {
        toast.success(t("roommates.messages.createSuccess"));
        setCreateOpen(false);
        queryClient.invalidateQueries({
          queryKey: [`/api/v1/residents/${residentId}/roommate-requests`],
        });
      },
      onError: (error: unknown) => {
        toast.apiError(error, t("roommates.messages.createError"));
      },
    },
  });

  const approveMutation = useApproveRoommateRequest({
    mutation: {
      onSuccess: () => {
        toast.success(t("roommates.messages.approveSuccess"));
        queryClient.invalidateQueries({
          queryKey: [`/api/v1/residents/${residentId}/roommate-requests`],
        });
      },
      onError: (error: unknown) => {
        toast.apiError(error, t("roommates.messages.approveError"));
      },
    },
  });

  const rejectMutation = useRejectRoommateRequest({
    mutation: {
      onSuccess: () => {
        toast.success(t("roommates.messages.rejectSuccess"));
        setRejectId(null);
        setRejectReason("");
        queryClient.invalidateQueries({
          queryKey: [`/api/v1/residents/${residentId}/roommate-requests`],
        });
      },
      onError: (error: unknown) => {
        toast.apiError(error, t("roommates.messages.rejectError"));
      },
    },
  });

  const checkInMutation = useCheckInRoommateRequest({
    mutation: {
      onSuccess: () => {
        toast.success(t("roommates.messages.checkInSuccess"));
        setCheckInId(null);
        queryClient.invalidateQueries({
          queryKey: [`/api/v1/residents/${residentId}/roommate-requests`],
        });
      },
      onError: (error: unknown) => {
        toast.apiError(error, t("roommates.messages.checkInError"));
      },
    },
  });

  const requests =
    (requestsData?.data as unknown as { rows?: Array<Record<string, unknown>> } | undefined)
      ?.rows || [];

  const handleApprove = (id: string) => {
    approveMutation.mutate({ id });
  };

  const handleReject = () => {
    if (!rejectId) return;
    if (!rejectReason.trim()) {
      toast.error(t("roommates.messages.rejectReasonRequired"));
      return;
    }
    rejectMutation.mutate({ id: rejectId, data: { reason: rejectReason } });
  };

  const handleCheckIn = () => {
    if (!checkInId) return;
    const data: Record<string, unknown> = {};
    if (checkInMode === "bed") {
      if (!bedId.trim()) {
        toast.error(t("roommates.messages.bedIdRequired"));
        return;
      }
      data.bed_id = bedId;
      data.stay_type = stayType;
    } else if (checkInMode === "room") {
      if (!roomId.trim()) {
        toast.error(t("roommates.messages.roomIdRequired"));
        return;
      }
      data.room_id = roomId;
      data.stay_type = stayType;
    } else {
      data.use_requester_current_bed = true;
    }
    checkInMutation.mutate({ id: checkInId, data });
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Create button */}
      <div className="flex justify-end">
        <Button
          variant="outline"
          size="sm"
          leftIcon={<UserPlus className="h-4 w-4" />}
          onClick={() => setCreateOpen(true)}
        >
          {t("roommates.add")}
        </Button>
      </div>

      {/* List */}
      {isLoading ? (
        <div className="flex items-center justify-center py-8">
          <Spinner />
        </div>
      ) : requests.length === 0 ? (
        <div className="flex items-center justify-center py-8">
          <p className="text-sm text-gray-500">{t("roommates.empty")}</p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {requests.map((req) => {
            const status = (req.status as string) || "pending";
            const roommate = req.roommate as
              | {
                  full_name: string;
                  phone: string | null;
                  id_card: string | null;
                  status: string;
                }
              | undefined;
            const isCheckedIn = !!req.resident_stay_id;
            const rejectionReason = req.rejection_reason as string | null;

            return (
              <Card key={req.id as string}>
                <CardContent className="pt-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex flex-1 flex-col gap-2">
                      <div className="flex items-center gap-2">
                        <User className="h-4 w-4 text-gray-400" />
                        <span className="text-sm font-medium text-gray-900">
                          {roommate?.full_name || "N/A"}
                        </span>
                        <Badge variant={STATUS_VARIANTS[status] || "default"}>
                          {status in STATUS_LABEL_KEYS ? t(STATUS_LABEL_KEYS[status]) : status}
                        </Badge>
                        {isCheckedIn && (
                          <Badge variant="success">{t("roommates.checkedIn")}</Badge>
                        )}
                      </div>
                      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-500">
                        {roommate?.phone && (
                          <span className="flex items-center gap-1">
                            <Phone className="h-3 w-3" />
                            {roommate.phone}
                          </span>
                        )}
                        {roommate?.id_card && (
                          <span>{t("roommates.idCard", { id: roommate.id_card })}</span>
                        )}
                        {(req.relationship as string | null) && (
                          <span className="flex items-center gap-1">
                            <Heart className="h-3 w-3" />
                            {req.relationship as string}
                          </span>
                        )}
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {fmt.date(req.created_at as string)}
                        </span>
                      </div>
                      {rejectionReason && (
                        <p className="text-xs text-red-600">
                          {t("roommates.rejectReasonLine", { reason: rejectionReason })}
                        </p>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2">
                      {status === "pending" && (
                        <>
                          <Button
                            size="sm"
                            variant="primary"
                            leftIcon={<Check className="h-3.5 w-3.5" />}
                            onClick={() => handleApprove(req.id as string)}
                            disabled={approveMutation.isPending}
                          >
                            {t("roommates.approve")}
                          </Button>
                          <Button
                            size="sm"
                            variant="danger"
                            leftIcon={<X className="h-3.5 w-3.5" />}
                            onClick={() => {
                              setRejectId(req.id as string);
                              setRejectReason("");
                            }}
                            disabled={rejectMutation.isPending}
                          >
                            {t("roommates.reject")}
                          </Button>
                        </>
                      )}
                      {status === "approved" && !isCheckedIn && (
                        <Button
                          size="sm"
                          leftIcon={<LogIn className="h-3.5 w-3.5" />}
                          onClick={() => {
                            setCheckInId(req.id as string);
                            setCheckInMode("current");
                            setBedId("");
                            setRoomId("");
                            setStayType("permanent");
                          }}
                          disabled={checkInMutation.isPending}
                        >
                          {t("roommates.checkIn")}
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Create dialog */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent
          className="max-w-lg"
          title={t("roommates.createDialog.title")}
          description={t("roommates.createDialog.description")}
        >
          <CreateRoommateForm
            onSubmit={(data) => createMutation.mutate({ data })}
            isLoading={createMutation.isPending}
          />
        </DialogContent>
      </Dialog>

      {/* Reject dialog */}
      <Dialog open={!!rejectId} onOpenChange={(v) => !v && setRejectId(null)}>
        <DialogContent
          className="max-w-md"
          title={t("roommates.rejectDialog.title")}
          description={t("roommates.rejectDialog.description")}
        >
          <div className="flex flex-col gap-4">
            <Input
              label={t("roommates.rejectDialog.reason")}
              placeholder={t("roommates.rejectDialog.reasonPlaceholder")}
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
            />
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setRejectId(null)}>
                {t("roommates.rejectDialog.cancel")}
              </Button>
              <Button
                variant="danger"
                onClick={handleReject}
                disabled={rejectMutation.isPending || !rejectReason.trim()}
              >
                {rejectMutation.isPending
                  ? t("roommates.rejectDialog.processing")
                  : t("roommates.rejectDialog.confirm")}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Check-in dialog */}
      <Dialog open={!!checkInId} onOpenChange={(v) => !v && setCheckInId(null)}>
        <DialogContent
          className="max-w-md"
          title={t("roommates.checkInDialog.title")}
          description={t("roommates.checkInDialog.description")}
        >
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-gray-700">
                {t("roommates.checkInDialog.mode")}
              </label>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant={checkInMode === "current" ? "primary" : "outline"}
                  onClick={() => setCheckInMode("current")}
                >
                  {t("roommates.checkInDialog.useCurrentBed")}
                </Button>
                <Button
                  size="sm"
                  variant={checkInMode === "bed" ? "primary" : "outline"}
                  onClick={() => setCheckInMode("bed")}
                >
                  {t("roommates.checkInDialog.chooseBed")}
                </Button>
                <Button
                  size="sm"
                  variant={checkInMode === "room" ? "primary" : "outline"}
                  onClick={() => setCheckInMode("room")}
                >
                  {t("roommates.checkInDialog.chooseRoom")}
                </Button>
              </div>
            </div>

            {checkInMode === "bed" && (
              <Input
                label={t("roommates.checkInDialog.bedId")}
                placeholder={t("roommates.checkInDialog.bedIdPlaceholder")}
                value={bedId}
                onChange={(e) => setBedId(e.target.value)}
              />
            )}
            {checkInMode === "room" && (
              <Input
                label={t("roommates.checkInDialog.roomId")}
                placeholder={t("roommates.checkInDialog.roomIdPlaceholder")}
                value={roomId}
                onChange={(e) => setRoomId(e.target.value)}
              />
            )}
            {(checkInMode === "bed" || checkInMode === "room") && (
              <div className="flex flex-col gap-2">
                <label className="text-sm font-medium text-gray-700">
                  {t("roommates.checkInDialog.stayType")}
                </label>
                <div className="flex flex-wrap gap-2">
                  {STAY_TYPE_OPTIONS.map((opt) => (
                    <Button
                      key={opt.value}
                      size="sm"
                      variant={stayType === opt.value ? "primary" : "outline"}
                      onClick={() => setStayType(opt.value)}
                    >
                      {t(opt.labelKey)}
                    </Button>
                  ))}
                </div>
              </div>
            )}

            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setCheckInId(null)}>
                {t("roommates.checkInDialog.cancel")}
              </Button>
              <Button onClick={handleCheckIn} disabled={checkInMutation.isPending}>
                {checkInMutation.isPending
                  ? t("roommates.checkInDialog.processing")
                  : t("roommates.checkInDialog.confirm")}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function CreateRoommateForm({
  onSubmit,
  isLoading,
}: {
  onSubmit: (data: {
    full_name: string;
    phone?: string;
    id_card?: string;
    date_of_birth?: string;
    nationality?: string;
    job?: string;
    relationship?: string;
  }) => void;
  isLoading: boolean;
}) {
  const t = useTranslations("tenants");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [idCard, setIdCard] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [nationality, setNationality] = useState("Việt Nam");
  const [job, setJob] = useState("");
  const [relationship, setRelationship] = useState("");

  const handleSubmit = () => {
    if (!fullName.trim()) {
      toast.error(t("roommates.messages.fullNameRequired"));
      return;
    }
    if (!phone.trim() && !idCard.trim()) {
      toast.error(t("roommates.messages.phoneOrIdRequired"));
      return;
    }
    onSubmit({
      full_name: fullName,
      phone: phone || undefined,
      id_card: idCard || undefined,
      date_of_birth: dateOfBirth || undefined,
      nationality: nationality || undefined,
      job: job || undefined,
      relationship: relationship || undefined,
    });
  };

  return (
    <div className="flex flex-col gap-4">
      <Input
        label={t("roommates.createForm.fullName")}
        placeholder={t("roommates.createForm.fullNamePlaceholder")}
        value={fullName}
        onChange={(e) => setFullName(e.target.value)}
      />
      <div className="grid grid-cols-2 gap-3">
        <Input
          label={t("roommates.createForm.phone")}
          placeholder={t("roommates.createForm.phonePlaceholder")}
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
        />
        <Input
          label={t("roommates.createForm.idCard")}
          placeholder={t("roommates.createForm.idCardPlaceholder")}
          value={idCard}
          onChange={(e) => setIdCard(e.target.value)}
        />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Input
          label={t("roommates.createForm.dateOfBirth")}
          type="date"
          value={dateOfBirth}
          onChange={(e) => setDateOfBirth(e.target.value)}
        />
        <Input
          label={t("roommates.createForm.nationality")}
          placeholder={t("roommates.createForm.nationalityPlaceholder")}
          value={nationality}
          onChange={(e) => setNationality(e.target.value)}
        />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Input
          label={t("roommates.createForm.job")}
          placeholder={t("roommates.createForm.jobPlaceholder")}
          value={job}
          onChange={(e) => setJob(e.target.value)}
        />
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-gray-700">
            {t("roommates.createForm.relationship")}
          </label>
          <select
            className="h-9 rounded-md border border-gray-300 px-3 text-sm"
            value={relationship}
            onChange={(e) => setRelationship(e.target.value)}
          >
            <option value="">{t("roommates.createForm.relationshipPlaceholder")}</option>
            {RELATIONSHIP_OPTIONS.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div className="flex justify-end gap-2">
        <Button variant="outline" onClick={() => {}}>
          {t("roommates.createForm.cancel")}
        </Button>
        <Button onClick={handleSubmit} disabled={isLoading}>
          {isLoading ? t("roommates.createForm.creating") : t("roommates.createForm.submit")}
        </Button>
      </div>
    </div>
  );
}
