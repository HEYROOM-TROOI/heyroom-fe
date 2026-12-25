"use client";

import { use, useState } from "react";
import { useTranslations } from "next-intl";
import { useInfiniteQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Lock } from "lucide-react";
import { ModerationDialog, type ModerationTarget } from "@/components/admin/ModerationDialog";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { MessageBubble } from "@/components/messaging/MessageBubble";
import { useRouter } from "@/i18n/navigation";
import { useFormat } from "@/lib/i18n/use-format";
import { toast } from "@/lib/utils/toast";
import { messagingApi, messagingKeys } from "@/lib/api/messaging";

/** Admin review of a reported conversation: read-only, up to the report time, every open audited. */
export default function ConversationReportReviewPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const t = useTranslations("messaging");
  const tm = useTranslations("moderation");
  const [target, setTarget] = useState<ModerationTarget | null>(null);
  const fmt = useFormat();
  const router = useRouter();
  const qc = useQueryClient();
  const [confirm, setConfirm] = useState(false);
  // Pages are oldest-first, newest page first; older pages load on demand (each read is audited).
  const review = useInfiniteQuery({
    queryKey: messagingKeys.report(id),
    queryFn: ({ pageParam }) => messagingApi.reportReview(id, pageParam),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (last) =>
      last.data?.has_more ? (last.data.messages[0]?.id ?? undefined) : undefined,
    retry: false,
  });
  const resolve = useMutation({
    mutationFn: () => messagingApi.resolveReport(id),
    onSuccess: () => {
      toast.success(t("reports.resolvedToast"));
      void qc.invalidateQueries({ queryKey: messagingKeys.all });
      router.push("/admin/conversation-reports");
    },
    onError: (error) => toast.apiError(error),
  });
  const data = review.data?.pages[0]?.data;
  const messages = [...(review.data?.pages ?? [])]
    .reverse()
    .flatMap((page) => page.data?.messages ?? []);
  // Everyone who wrote in what the admin can see, once each. The reporter is marked: an unnamed or
  // unmarked button is how the wrong person gets locked.
  const people = [
    ...new Map(
      messages
        .filter(
          (m) => m.sender_kind === "USER" && m.sender_user_id && m.sender_label && !m.mine,
        )
        .map((m) => [m.sender_user_id as string, m.sender_label as string]),
    ),
  ];

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t("reports.title")}
        description={
          data
            ? t("reports.reportedAt", { time: fmt.dateTime(data.report.reported_at) })
            : undefined
        }
        actions={
          data?.report.status === "OPEN" ? (
            <Button onClick={() => setConfirm(true)}>{t("reports.resolve")}</Button>
          ) : undefined
        }
      />
      <p
        role="status"
        className="border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900"
      >
        {t("conversation.readOnlyReviewer")}
      </p>
      {review.isLoading ? (
        <div className="h-40 animate-pulse rounded-2xl bg-slate-100" />
      ) : !data ? (
        <p className="text-sm text-slate-500">{t("conversation.notFound")}</p>
      ) : (
        <section
          aria-label={data.conversation.title}
          className="rounded-2xl border border-[#e8e2d8] bg-white"
        >
          <header className="border-b border-[#e8e2d8] px-4 py-3">
            <h2 className="text-base font-semibold text-slate-900">
              {data.conversation.title}
            </h2>
            <p className="text-xs text-slate-500">
              {t(`kinds.${data.conversation.kind}`)} ·{" "}
              {t(`report.reasons.${data.report.reason}`)}
              {data.report.note ? ` · “${data.report.note}”` : ""}
            </p>
          </header>
          <div role="log" className="space-y-4 px-4 py-5 sm:px-6">
            {review.hasNextPage ? (
              <div className="flex justify-center">
                <Button
                  variant="outline"
                  size="sm"
                  loading={review.isFetchingNextPage}
                  onClick={() => void review.fetchNextPage()}
                >
                  {t("conversation.loadOlder")}
                </Button>
              </div>
            ) : null}
            {messages.map((m) => (
              <div
                key={m.id}
                className={
                  m.id === data.report.message_id
                    ? "rounded-2xl ring-2 ring-amber-300 ring-offset-4"
                    : undefined
                }
              >
                <MessageBubble message={m} conversation={data.conversation} seen={false} />
              </div>
            ))}
          </div>
        </section>
      )}
      {people.length ? (
        <section className="rounded-2xl border border-[#e8e2d8] bg-white px-4 py-4">
          <h2 className="text-sm font-semibold text-slate-900">{tm("report.title")}</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {people.map(([personId, name]) => (
              <Button
                key={personId}
                variant="outline"
                leftIcon={<Lock className="size-4" />}
                onClick={() =>
                  setTarget({ kind: "account", id: personId, name, blocked: false })
                }
              >
                {tm("report.lock", { name })}
                {personId === data?.report.reporter_id ? ` (${tm("report.reporter")})` : ""}
              </Button>
            ))}
          </div>
        </section>
      ) : null}
      {target ? <ModerationDialog target={target} onClose={() => setTarget(null)} /> : null}
      <ConfirmDialog
        open={confirm}
        onOpenChange={setConfirm}
        variant="warning"
        title={t("reports.resolve")}
        isLoading={resolve.isPending}
        onConfirm={() => resolve.mutate()}
      />
    </div>
  );
}
