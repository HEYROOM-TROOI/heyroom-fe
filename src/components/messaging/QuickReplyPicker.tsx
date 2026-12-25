"use client";

import { useTranslations } from "next-intl";
import { RefreshCw, Sparkles, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { useAddQuickReplyStarters, useQuickReplies } from "@/lib/api/messaging";
import { workspaceHref } from "@/lib/auth/workspace-routes";
import { toast } from "@/lib/utils/toast";

export type QuickReplyRole = "owner" | "staff" | "admin";

/** The replies above the message input. It always says something: loading, failed, none yet, or the list. */
export function QuickReplyPicker({
  role,
  onPick,
  onClose,
}: {
  role: QuickReplyRole;
  onPick: (body: string) => void;
  onClose: () => void;
}) {
  const t = useTranslations("messaging.quickReplies");
  const replies = useQuickReplies();
  const addStarters = useAddQuickReplyStarters();
  const items = replies.data?.items ?? [];

  return (
    <section
      aria-label={t("title")}
      className="mb-2 overflow-hidden rounded-xl border border-[#e8e2d8] bg-white"
    >
      <header className="flex items-center gap-3 border-b border-[#e8e2d8] py-1 pr-1 pl-4">
        <p className="min-w-0 flex-1 truncate text-sm font-semibold text-slate-800">
          {t("title")}
        </p>
        {replies.data?.can_edit ? (
          <Link
            href={workspaceHref(role, "/quick-replies")}
            className="shrink-0 rounded text-xs font-semibold text-[#123b70] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70]"
          >
            {t("manage")}
          </Link>
        ) : null}
        <button
          type="button"
          onClick={onClose}
          aria-label={t("close")}
          title={t("close")}
          className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-[#123b70]"
        >
          <X className="size-4" aria-hidden />
        </button>
      </header>
      {replies.isPending ? (
        <div role="status" aria-label={t("loading")} className="space-y-2 p-3">
          <div className="h-9 animate-pulse rounded-lg bg-slate-100" />
          <div className="h-9 animate-pulse rounded-lg bg-slate-100" />
        </div>
      ) : replies.isError ? (
        <div role="alert" className="flex flex-wrap items-center gap-3 p-4">
          <p className="min-w-0 flex-1 text-sm text-slate-600">{t("loadFailed")}</p>
          <Button
            size="sm"
            variant="outline"
            leftIcon={<RefreshCw />}
            loading={replies.isFetching}
            onClick={() => void replies.refetch()}
          >
            {t("retry")}
          </Button>
        </div>
      ) : items.length === 0 ? (
        <div className="flex flex-wrap items-center gap-3 p-4">
          <p className="min-w-52 flex-1 text-sm text-slate-600">
            <span className="block font-semibold text-slate-800">{t("empty")}</span>
            {t(role === "staff" ? "emptyStaff" : "emptyHint")}
          </p>
          {role !== "staff" ? (
            <Button
              size="sm"
              leftIcon={<Sparkles />}
              loading={addStarters.isPending}
              onClick={() =>
                addStarters.mutate(undefined, { onError: (error) => toast.apiError(error) })
              }
            >
              {t("starters")}
            </Button>
          ) : null}
        </div>
      ) : (
        <ul className="max-h-48 overflow-y-auto p-1">
          {items.map((reply) => (
            <li key={reply.id}>
              <button
                type="button"
                className="block w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-slate-50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#123b70]"
                onClick={() => onPick(reply.body)}
              >
                <span className="font-semibold text-slate-800">{reply.title}</span>
                <span className="block truncate text-xs text-slate-500">{reply.body}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
