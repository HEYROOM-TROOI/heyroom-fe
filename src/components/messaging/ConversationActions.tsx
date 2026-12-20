"use client";

import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { toast } from "@/lib/utils/toast";
import { useTransition, type ConversationDetail } from "@/lib/api/messaging";

/**
 * Header actions of a conversation (Task 15): the admin support workflow (take, resolve, reopen),
 * a subject reopening their resolved case, and the owner/staff "only the landlord can post" switch.
 */
export function ConversationActions({
  conversation: c,
}: {
  conversation: ConversationDetail;
}) {
  const t = useTranslations("messaging.support");
  const transition = useTransition();
  const run = (body: Parameters<ReturnType<typeof useTransition>["mutate"]>[0], ok: string) =>
    transition.mutate(body, {
      onSuccess: () => toast.success(ok),
      onError: (error) => toast.apiError(error),
    });

  if (c.kind === "SUPPORT" && c.viewer === "admin") {
    return (
      <div className="flex flex-wrap gap-2">
        {c.status !== "RESOLVED" && !c.assigned_admin_id ? (
          <Button
            size="sm"
            variant="outline"
            loading={transition.isPending}
            onClick={() => run({ id: c.id, action: "ASSIGN_SELF" }, t("updated"))}
          >
            {t("assignSelf")}
          </Button>
        ) : null}
        {c.status !== "RESOLVED" ? (
          <Button
            size="sm"
            loading={transition.isPending}
            onClick={() => run({ id: c.id, action: "RESOLVE" }, t("updated"))}
          >
            {t("resolve")}
          </Button>
        ) : (
          <Button
            size="sm"
            variant="outline"
            loading={transition.isPending}
            onClick={() => run({ id: c.id, action: "REOPEN" }, t("updated"))}
          >
            {t("reopen")}
          </Button>
        )}
      </div>
    );
  }
  if (c.kind === "SUPPORT" && c.viewer === "subject" && c.status === "RESOLVED") {
    return (
      <Button
        size="sm"
        variant="outline"
        loading={transition.isPending}
        onClick={() => run({ id: c.id, action: "REOPEN" }, t("updated"))}
      >
        {t("reopen")}
      </Button>
    );
  }
  if (c.kind === "PROPERTY_GROUP" && (c.viewer === "owner" || c.viewer === "staff")) {
    const staffOnly = c.posting_mode === "STAFF_ONLY";
    return (
      <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700">
        <input
          type="checkbox"
          className="size-4 accent-[#123b70]"
          checked={staffOnly}
          disabled={transition.isPending}
          onChange={() =>
            run(
              { id: c.id, action: "SET_POSTING_MODE", mode: staffOnly ? "ALL" : "STAFF_ONLY" },
              staffOnly ? t("postingModeOff") : t("postingModeOn"),
            )
          }
        />
        {/* label text lives in messaging.conversation */}
        <PostingModeLabel />
      </label>
    );
  }
  return null;
}

function PostingModeLabel() {
  const t = useTranslations("messaging.conversation");
  return <>{t("postingModeStaffOnly")}</>;
}
