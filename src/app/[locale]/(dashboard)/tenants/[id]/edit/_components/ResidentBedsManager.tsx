"use client";

import { useState, useCallback } from "react";
import {
  BedDouble,
  Building2,
  DoorOpen,
  Home,
  ArrowRightLeft,
  Trash2,
  CalendarDays,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { MultiBedSelector } from "@/components/filters/multi-bed-selector";
import { useUpdateResidentBeds, useRemoveResidentBeds } from "@/api/endpoints/residents";
import type { ResidenceInfo } from "@/api/models";
import { toast } from "@/lib/utils/toast";
import { useInvalidate } from "@/lib/query";
import { useFormat } from "@/lib/i18n/use-format";

interface ResidentBedsManagerProps {
  residentId: string;
  residences?: ResidenceInfo[];
}

export function ResidentBedsManager({ residentId, residences }: ResidentBedsManagerProps) {
  const t = useTranslations("tenants");
  const fmt = useFormat();
  const invalidate = useInvalidate();

  const updateMutation = useUpdateResidentBeds();
  const removeMutation = useRemoveResidentBeds();

  const [selectedBedIds, setSelectedBedIds] = useState<string[]>(
    () =>
      residences
        ?.filter((r): r is NonNullable<typeof r> => !!r)
        .map((r) => r.bed_id)
        .filter((id): id is string => !!id) ?? [],
  );
  const [moveInDate, setMoveInDate] = useState<string>("");
  const [stayType, setStayType] = useState<string>("permanent");
  const [moveOutDate, setMoveOutDate] = useState<string>("");
  const [moveOutReason, setMoveOutReason] = useState<string>("");
  const [moveOutNotes, setMoveOutNotes] = useState<string>("");
  const [confirmRemoveOpen, setConfirmRemoveOpen] = useState(false);

  const validResidences = residences?.filter((r): r is NonNullable<typeof r> => !!r) ?? [];
  const hasCurrentBed = validResidences.some((r) => !!r.bed_id);

  const handleUpdateBed = useCallback(async () => {
    if (selectedBedIds.length === 0) {
      toast.error(t("bedsManager.bedRequired"));
      return;
    }

    try {
      await updateMutation.mutateAsync({
        id: residentId,
        data: {
          bed_ids: selectedBedIds,
          move_out_at: moveOutDate || undefined,
          move_out_reason: moveOutReason || undefined,
          move_out_notes: moveOutNotes || undefined,
        },
      });

      toast.success(t("bedsManager.updateSuccess"));
      await invalidate.resource("residents", residentId);

      setMoveOutDate("");
      setMoveOutReason("");
      setMoveOutNotes("");
    } catch (error: unknown) {
      toast.apiError(error, t("bedsManager.updateError"));
    }
  }, [
    selectedBedIds,
    residentId,
    moveOutDate,
    moveOutReason,
    moveOutNotes,
    updateMutation,
    invalidate,
    t,
  ]);

  const handleRemoveAllBeds = useCallback(async () => {
    const bedIds = selectedBedIds.filter(Boolean);
    if (bedIds.length === 0) return;

    try {
      await removeMutation.mutateAsync({
        id: residentId,
        data: {
          bed_ids: bedIds,
          move_out_at: moveOutDate || undefined,
          move_out_reason: moveOutReason || undefined,
          move_out_notes: moveOutNotes || undefined,
        },
      });

      toast.success(t("bedsManager.removeSuccess"));
      await invalidate.resource("residents", residentId);

      setSelectedBedIds([]);
      setMoveOutDate("");
      setMoveOutReason("");
      setMoveOutNotes("");
      setConfirmRemoveOpen(false);
    } catch (error: unknown) {
      toast.apiError(error, t("bedsManager.removeError"));
    }
  }, [
    selectedBedIds,
    residentId,
    moveOutDate,
    moveOutReason,
    moveOutNotes,
    removeMutation,
    invalidate,
    t,
  ]);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <BedDouble className="h-5 w-5 text-[var(--primary)]" />
          {t("bedsManager.title")}
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Current residence info */}
        {hasCurrentBed ? (
          <div className="rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--surface-subtle)]/40 p-4">
            <p className="mb-3 text-xs font-semibold tracking-wider text-[var(--text-muted)] uppercase">
              {t("bedsManager.currentInfo")}
            </p>
            <div className="space-y-3">
              {validResidences.map((res, idx) => (
                <div
                  key={res.bed_id || idx}
                  className="grid grid-cols-1 gap-2 rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface)]/60 p-3 sm:grid-cols-2"
                >
                  <div className="flex items-center gap-2 text-sm">
                    <Building2 className="h-4 w-4 text-[var(--text-muted)]" />
                    <span className="text-[var(--text-secondary)]">
                      {t("bedsManager.building")}
                    </span>
                    <span className="font-medium text-[var(--text-primary)]">
                      {res.building_name || res.building_code || "-"}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Home className="h-4 w-4 text-[var(--text-muted)]" />
                    <span className="text-[var(--text-secondary)]">
                      {t("bedsManager.apartment")}
                    </span>
                    <span className="font-medium text-[var(--text-primary)]">
                      {res.apartment_name || res.apartment_code || "-"}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <DoorOpen className="h-4 w-4 text-[var(--text-muted)]" />
                    <span className="text-[var(--text-secondary)]">
                      {t("bedsManager.room")}
                    </span>
                    <span className="font-medium text-[var(--text-primary)]">
                      {res.room_name || res.room_code || "-"}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <BedDouble className="h-4 w-4 text-[var(--text-muted)]" />
                    <span className="text-[var(--text-secondary)]">
                      {t("bedsManager.bed")}
                    </span>
                    <span className="font-medium text-[var(--text-primary)]">
                      {res.bed_name || res.bed_code || "-"}
                    </span>
                  </div>
                  {res.move_in_at && (
                    <div className="flex items-center gap-2 text-sm sm:col-span-2">
                      <CalendarDays className="h-4 w-4 text-[var(--text-muted)]" />
                      <span className="text-[var(--text-secondary)]">
                        {t("bedsManager.moveIn")}
                      </span>
                      <span className="font-medium text-[var(--text-primary)]">
                        {fmt.date(res.move_in_at)}
                      </span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="rounded-[var(--radius-lg)] border border-dashed border-[var(--border)] bg-[var(--surface-subtle)]/20 p-6 text-center">
            <BedDouble className="mx-auto h-8 w-8 text-[var(--text-muted)]" />
            <p className="mt-2 text-sm text-[var(--text-muted)]">{t("bedsManager.noBed")}</p>
          </div>
        )}

        {/* Switch bed section */}
        <div className="space-y-4">
          <p className="text-xs font-semibold tracking-wider text-[var(--text-muted)] uppercase">
            {hasCurrentBed ? t("bedsManager.switchBed") : t("bedsManager.assignBed")}
          </p>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <MultiBedSelector value={selectedBedIds} onChange={setSelectedBedIds} />
            </div>

            {hasCurrentBed && (
              <>
                <Input
                  label={t("bedsManager.moveOutDate")}
                  type="date"
                  value={moveOutDate}
                  onChange={(e) => setMoveOutDate(e.target.value)}
                />
                <Input
                  label={t("bedsManager.moveOutReason")}
                  value={moveOutReason}
                  onChange={(e) => setMoveOutReason(e.target.value)}
                  placeholder={t("bedsManager.moveOutReasonPlaceholder")}
                />
              </>
            )}

            {!hasCurrentBed && (
              <>
                <Input
                  label={t("bedsManager.moveInDate")}
                  type="date"
                  value={moveInDate}
                  onChange={(e) => setMoveInDate(e.target.value)}
                />
                <Select
                  label={t("bedsManager.stayType")}
                  value={stayType}
                  onValueChangeSync={(v) => setStayType(v)}
                  options={[
                    { value: "permanent", label: t("bedsManager.stayTypeOptions.permanent") },
                    { value: "temporary", label: t("bedsManager.stayTypeOptions.temporary") },
                  ]}
                />
              </>
            )}

            {hasCurrentBed && (
              <div className="sm:col-span-2">
                <Input
                  label={t("bedsManager.notes")}
                  value={moveOutNotes}
                  onChange={(e) => setMoveOutNotes(e.target.value)}
                  placeholder={t("bedsManager.notesPlaceholder")}
                />
              </div>
            )}
          </div>

          <div className="flex items-center gap-3 pt-2">
            <Button
              variant="primary"
              leftIcon={<ArrowRightLeft className="h-4 w-4" />}
              loading={updateMutation.isPending}
              disabled={selectedBedIds.length === 0 || updateMutation.isPending}
              onClick={handleUpdateBed}
            >
              {hasCurrentBed ? t("bedsManager.updateBed") : t("bedsManager.assignBedButton")}
            </Button>

            {hasCurrentBed && (
              <Button
                variant="danger"
                leftIcon={<Trash2 className="h-4 w-4" />}
                onClick={() => setConfirmRemoveOpen(true)}
              >
                {t("bedsManager.removeBed")}
              </Button>
            )}
          </div>
        </div>
      </CardContent>

      {/* Remove confirmation */}
      <ConfirmDialog
        open={confirmRemoveOpen}
        onOpenChange={setConfirmRemoveOpen}
        variant="delete"
        title={t("bedsManager.confirmTitle")}
        description={t("bedsManager.confirmDescription")}
        confirmLabel={t("bedsManager.confirmRemoveAll")}
        isLoading={removeMutation.isPending}
        onConfirm={handleRemoveAllBeds}
      />
    </Card>
  );
}
