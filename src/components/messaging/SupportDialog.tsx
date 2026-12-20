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
import { apiErrorOf, useStartSupport, type SupportCategory } from "@/lib/api/messaging";

const CATEGORIES: SupportCategory[] = ["BUG", "IOT_DEVICE", "BILLING", "ACCOUNT", "OTHER"];

/**
 * Opens a HeyRoom support conversation: "Báo lỗi", "Chat với HeyRoom", "Báo cáo tin đăng".
 * On success the caller decides where to go (usually the inbox with `?c=`).
 */
export function SupportDialog({
  open,
  onOpenChange,
  category,
  relatedListingId,
  title,
  initialBody,
  onOpened,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Fixed category (e.g. LISTING_REPORT); when absent the user picks one. */
  category?: SupportCategory;
  relatedListingId?: string;
  title?: string;
  /** Text the box starts with (Rumi's handover carries what was asked). */
  initialBody?: string;
  onOpened: (conversationId: string) => void;
}) {
  const t = useTranslations("messaging");
  const start = useStartSupport();
  const [picked, setPicked] = useState<SupportCategory>("BUG");
  const [body, setBody] = useState(initialBody ?? "");

  const submit = () =>
    start.mutate(
      {
        category: category ?? picked,
        body: body.trim(),
        related_listing_id: relatedListingId,
        page_url: category ? undefined : window.location.pathname.slice(0, 300),
      },
      {
        onSuccess: (res) => {
          setBody("");
          onOpenChange(false);
          if (res.data?.conversation_id) onOpened(res.data.conversation_id);
        },
        onError: (error) =>
          apiErrorOf(error).code === "TOO_MANY_REQUESTS"
            ? toast.error(t("entry.supportLimit"))
            : toast.apiError(error, t("report.failed")),
      },
    );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title ?? t("entry.supportTitle")}</DialogTitle>
        </DialogHeader>
        <div className="flex flex-col gap-4">
          {category ? null : (
            <Select
              label={t("entry.supportCategory")}
              value={picked}
              options={CATEGORIES.map((value) => ({ value, label: t(`categories.${value}`) }))}
              onValueChange={(value) => setPicked(value as SupportCategory)}
            />
          )}
          <label className="flex flex-col gap-1.5 text-sm font-medium text-slate-700">
            {category === "LISTING_REPORT" ? t("report.listingNote") : t("entry.supportBody")}
            <Textarea
              value={body}
              maxLength={2000}
              rows={4}
              onChange={(event) => setBody(event.target.value)}
            />
          </label>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            {t("report.cancel")}
          </Button>
          <Button loading={start.isPending} disabled={!body.trim()} onClick={submit}>
            {t("entry.supportSend")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
