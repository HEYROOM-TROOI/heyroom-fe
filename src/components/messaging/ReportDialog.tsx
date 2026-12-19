"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/lib/utils/toast";
import { useReport, type ReportReason } from "@/lib/api/messaging";

const REASONS: ReportReason[] = ["SCAM", "HARASSMENT", "SPAM", "FAKE_LISTING", "OTHER"];

/** Report a message (or the whole conversation): opens a HeyRoom support case for the reporter. */
export function ReportDialog({
  conversationId,
  messageId,
  defaultReason = "SCAM",
  open,
  onOpenChange,
}: {
  conversationId: string;
  messageId?: string;
  defaultReason?: ReportReason;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const t = useTranslations("messaging.report");
  const report = useReport();
  const [reason, setReason] = useState<ReportReason>(defaultReason);
  const [note, setNote] = useState("");

  const submit = () =>
    report.mutate(
      { id: conversationId, message_id: messageId, reason, note: note.trim() || undefined },
      {
        onSuccess: () => {
          toast.success(t("sent"));
          setNote("");
          onOpenChange(false);
        },
        onError: (error) => toast.apiError(error, t("failed")),
      },
    );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("title")}</DialogTitle>
        </DialogHeader>
        <div className="flex flex-col gap-4">
          <Select
            label={t("reason")}
            value={reason}
            options={REASONS.map((value) => ({ value, label: t(`reasons.${value}`) }))}
            onValueChange={(value) => setReason(value as ReportReason)}
          />
          <label className="flex flex-col gap-1.5 text-sm font-medium text-slate-700">
            {t("note")}
            <Textarea
              value={note}
              maxLength={1000}
              rows={3}
              onChange={(event) => setNote(event.target.value)}
            />
          </label>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            {t("cancel")}
          </Button>
          <Button loading={report.isPending} onClick={submit}>
            {t("submit")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
