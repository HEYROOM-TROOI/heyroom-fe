"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { FormDialog } from "@/components/ui/form-dialog";
import { Textarea } from "@/components/ui/textarea";
import { useModerateListing, useSetAccountStatus } from "@/lib/api/moderation";
import { toast } from "@/lib/utils/toast";

const MIN_REASON = 5;

export type ModerationTarget = {
  /** account: lock/unlock a person. listing: take down/allow again. */
  kind: "account" | "listing";
  id: string;
  name: string;
  /** Already locked or taken down: the dialog offers the way back. */
  blocked: boolean;
  reason?: string | null;
};

/** One dialog for the four admin actions; the reason is required because the person affected reads it. */
export function ModerationDialog({
  target,
  onClose,
}: {
  target: ModerationTarget;
  onClose: () => void;
}) {
  const t = useTranslations(
    `moderation.${target.kind}.${target.blocked ? "restore" : "block"}`,
  );
  const tc = useTranslations("moderation");
  const [reason, setReason] = useState("");
  const account = useSetAccountStatus();
  const listing = useModerateListing();
  const mutation = target.kind === "account" ? account : listing;
  const ready = target.blocked || reason.trim().length >= MIN_REASON;

  const submit = () => {
    if (!ready) return;
    mutation.mutate(
      { id: target.id, reason: target.blocked ? null : reason.trim() },
      {
        onSuccess: () => {
          toast.success(t("success"));
          onClose();
        },
        onError: (error: unknown) => toast.apiError(error),
      },
    );
  };

  return (
    <FormDialog
      title={t("title")}
      description={target.name}
      onClose={onClose}
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={mutation.isPending}>
            {tc("cancel")}
          </Button>
          <Button
            variant={target.blocked ? "primary" : "danger"}
            onClick={submit}
            disabled={!ready}
            loading={mutation.isPending}
          >
            {t("confirm")}
          </Button>
        </>
      }
    >
      <p className="text-sm leading-6 text-slate-600">{t("description")}</p>
      {target.blocked ? (
        target.reason ? (
          <p className="rounded-xl bg-slate-50 px-4 py-3 text-sm text-slate-700">
            {tc("currentReason", { reason: target.reason })}
          </p>
        ) : null
      ) : (
        <div>
          <Textarea
            id="moderation-reason"
            label={tc("reasonLabel")}
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            placeholder={t("reasonPlaceholder")}
            maxLength={500}
            rows={3}
            autoFocus
          />
          <p className="mt-1.5 text-xs text-slate-500">{t("reasonHint")}</p>
        </div>
      )}
    </FormDialog>
  );
}
