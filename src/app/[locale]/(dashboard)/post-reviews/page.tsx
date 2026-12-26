"use client";

import { useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { Archive, CheckCircle2, RefreshCw, Undo2, XCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/lib/utils/toast";
import {
  useArchiveAdminPost,
  useGetAdminPostById,
  useGetAdminPostReviewQueue,
  useReviewAdminPost,
} from "@/api/endpoints/posts";
import { useFormat } from "@/lib/i18n/use-format";
import {
  POST_STATUS_CONFIG,
  type EditorialCategory,
  type PostModerationStatus,
} from "../posts/_types";
import { PostContent, type PostContentMedia } from "@/components/public-site/PostContent";

type CategoryFilter = "" | EditorialCategory;

/**
 * Map a candidate/public media snapshot to renderer entries. The dashboard
 * previews images through the authenticated file endpoint, never the public
 * media route, so pending candidates stay invisible to guests.
 */
function toPreviewMedia(list: unknown): PostContentMedia[] {
  if (!Array.isArray(list)) return [];
  return list
    .map((entry) => {
      const media = entry as Record<string, unknown>;
      const fileId = String(media.file_id ?? "");
      if (!fileId) return null;
      return {
        file_id: fileId,
        url: `/api/v1/files/${encodeURIComponent(fileId)}/content`,
        alt_text: String(media.alt_text ?? ""),
        caption: (media.caption as string | null) ?? null,
        credit: (media.credit as string | null) ?? null,
      };
    })
    .filter((entry): entry is PostContentMedia => entry !== null);
}

/** One image row: thumbnail + the metadata Admin reviews (source/license included). */
function MediaMetadataList({
  media,
  cover,
  title,
  emptyLabel,
}: {
  media: Array<Record<string, unknown>>;
  cover: Record<string, unknown> | null;
  title: string;
  emptyLabel: string;
}) {
  const coverFileId = cover ? String(cover.file_id ?? "") : "";
  const rows = [
    ...(coverFileId
      ? [
          {
            key: `cover-${coverFileId}`,
            fileId: coverFileId,
            alt: String(cover?.alt_text ?? ""),
            caption: (cover?.caption as string | null) ?? null,
            source: (cover?.source_url as string | null) ?? null,
            credit: (cover?.credit as string | null) ?? null,
            license: (cover?.license_info as string | null) ?? null,
            label: "Cover",
          },
        ]
      : []),
    ...media.map((entry, index) => ({
      key: String(entry.file_id ?? index),
      fileId: String(entry.file_id ?? ""),
      alt: String(entry.alt_text ?? ""),
      caption: (entry.caption as string | null) ?? null,
      source: (entry.source_url as string | null) ?? null,
      credit: (entry.credit as string | null) ?? null,
      license: (entry.license_info as string | null) ?? null,
      label: `#${index + 1}`,
    })),
  ];
  return (
    <div className="mt-3 flex flex-col gap-2">
      <p className="text-xs font-semibold text-gray-700">{title}</p>
      {rows.length === 0 ? (
        <p className="text-xs text-gray-500">{emptyLabel}</p>
      ) : (
        rows.map((row) => (
          <div key={row.key} className="flex items-start gap-3 rounded-lg bg-white p-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`/api/v1/files/${encodeURIComponent(row.fileId)}/content`}
              alt={row.alt || row.fileId}
              className="size-14 shrink-0 rounded-md bg-gray-100 object-cover"
            />
            <div className="min-w-0 text-xs text-gray-600">
              <p className="font-medium text-gray-800">
                {row.label} · {row.fileId.slice(0, 8)}…
              </p>
              <p className="mt-0.5">alt: {row.alt || "—"}</p>
              {row.caption && <p className="mt-0.5">caption: {row.caption}</p>}
              {(row.source || row.credit || row.license) && (
                <p className="mt-0.5 truncate">
                  {row.source && <span className="mr-2">source: {row.source}</span>}
                  {row.credit && <span className="mr-2">credit: {row.credit}</span>}
                  {row.license && <span>license: {row.license}</span>}
                </p>
              )}
            </div>
          </div>
        ))
      )}
    </div>
  );
}

interface QueueRow {
  id: string;
  title: string;
  status: PostModerationStatus;
  editorial_category: EditorialCategory | null;
  submitted_at: string | null;
  authorName: string | null;
  authorEmail: string;
  isRevision: boolean;
}

interface DetailState {
  id: string;
  isRevision: boolean;
}

export default function PostReviewsPage() {
  const t = useTranslations("content.postsAdmin");
  const tPosts = useTranslations("content.posts");
  const queryClient = useQueryClient();
  const { dateTime } = useFormat();
  const [category, setCategory] = useState<CategoryFilter>("");
  const [detail, setDetail] = useState<DetailState | null>(null);
  const [reason, setReason] = useState("");

  const queueQuery = useGetAdminPostReviewQueue({
    page: 1,
    pageSize: 50,
    ...(category ? { category } : {}),
  });
  const detailQuery = useGetAdminPostById(detail?.id ?? "", {
    query: { enabled: Boolean(detail?.id) },
  });

  const reviewMutation = useReviewAdminPost();
  const archiveMutation = useArchiveAdminPost();

  const rows: QueueRow[] = useMemo(() => {
    const payload = (queueQuery.data as unknown as { data?: { rows?: unknown[] } } | undefined)
      ?.data;
    if (!payload?.rows) return [];
    return (payload.rows as Array<Record<string, unknown>>).map((row) => {
      const author = row.submitted_by as
        | { id?: string; name?: string | null; email?: string }
        | undefined;
      return {
        id: String(row.id ?? ""),
        title: String(row.title ?? ""),
        status: row.status as PostModerationStatus,
        editorial_category: (row.editorial_category as EditorialCategory | null) ?? null,
        submitted_at: (row.submitted_at as string | null) ?? null,
        authorName: author?.name ?? null,
        authorEmail: author?.email ?? "",
        isRevision: Boolean(row.has_pending_revision),
      };
    });
  }, [queueQuery.data]);

  const detailRow =
    (detailQuery.data as unknown as { data?: Record<string, unknown> } | undefined)?.data ??
    null;
  const candidate = detailRow?.pending_revision as Record<string, unknown> | null | undefined;
  // For a first submission the post row itself is the candidate; for a
  // published revision the candidate is the pending revision snapshot.
  const hasCandidate = detailRow
    ? Boolean(candidate) || detailRow.status === "PENDING_REVIEW"
    : false;
  const waiting = detailRow
    ? detailRow.status === "PENDING_REVIEW" ||
      (detailRow.status === "PUBLISHED" && Boolean(candidate))
    : false;

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ["posts"] });
    void queueQuery.refetch();
    if (detail?.id) void detailQuery.refetch();
  };

  const decide = async (action: "approve" | "request_changes" | "reject") => {
    if (!detail?.id) return;
    if (action !== "approve" && !reason.trim()) {
      toast.error(t("detail.reasonLabel"));
      return;
    }
    try {
      await reviewMutation.mutateAsync({
        id: detail.id,
        data: { action, reason: reason.trim() || undefined },
      });
      toast.success(
        action === "approve"
          ? t("detail.approveSuccess")
          : action === "request_changes"
            ? t("detail.requestChangesSuccess")
            : t("detail.rejectSuccess"),
      );
      setReason("");
      invalidate();
      if (action !== "approve") setDetail(null);
    } catch {
      // error toast comes from the shared error handler; keep the dialog open
    }
  };

  const handleArchive = async () => {
    if (!detail?.id) return;
    try {
      await archiveMutation.mutateAsync({ id: detail.id });
      toast.success(t("detail.archiveSuccess"));
      setDetail(null);
      invalidate();
    } catch {
      // handled globally
    }
  };

  const categoryOptions = [
    { value: "", label: t("filter.all") },
    { value: "NEWS", label: t("filter.NEWS") },
    { value: "RENTAL_SKILL", label: t("filter.RENTAL_SKILL") },
    { value: "EXPERIENCE", label: t("filter.EXPERIENCE") },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-[-0.03em] text-gray-900">
            {t("list.title")}
          </h1>
          <p className="mt-1 text-sm text-gray-600">{t("list.description")}</p>
        </div>
        <div className="flex items-center gap-3 max-sm:flex-wrap">
          <Select
            value={category}
            onChange={(event) => setCategory(event.target.value as CategoryFilter)}
            options={categoryOptions}
            aria-label={t("filter.all")}
            className="w-56"
          />
          <Button variant="outline" onClick={() => void queueQuery.refetch()}>
            <RefreshCw className="size-4" /> {t("list.refresh")}
          </Button>
        </div>
      </div>

      {queueQuery.isError ? (
        <p
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          {t("list.loadError")}
        </p>
      ) : queueQuery.isLoading ? (
        <p className="py-12 text-center text-sm text-gray-500">{t("list.loading")}</p>
      ) : rows.length === 0 ? (
        <p className="py-12 text-center text-sm text-gray-500">{t("list.empty")}</p>
      ) : (
        <div className="flex flex-col gap-3">
          {rows.map((row) => (
            <Card key={row.id}>
              <CardContent className="flex flex-wrap items-center justify-between gap-4 py-4">
                <div className="min-w-0 flex-1 max-sm:basis-full">
                  <p className="truncate font-medium text-gray-900">{row.title}</p>
                  <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-500">
                    <span>{row.authorName ?? row.authorEmail}</span>
                    {row.authorEmail && <span>{row.authorEmail}</span>}
                    {row.editorial_category && (
                      <span>{tPosts(`category.${row.editorial_category}`)}</span>
                    )}
                    {row.submitted_at && <span>{dateTime(row.submitted_at)}</span>}
                  </p>
                </div>
                <div className="flex items-center gap-3 max-sm:flex-wrap">
                  <Badge variant={row.isRevision ? "warning" : "secondary"}>
                    {row.isRevision ? t("table.kind_revision") : t("table.kind_new")}
                  </Badge>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setDetail({ id: row.id, isRevision: row.isRevision })}
                  >
                    {t("table.view")}
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog
        open={detail !== null}
        onOpenChange={(open) => {
          if (!open) {
            setDetail(null);
            setReason("");
          }
        }}
      >
        <DialogContent className="max-h-[85vh] max-w-3xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{detailRow ? String(detailRow.title) : ""}</DialogTitle>
          </DialogHeader>
          {detailQuery.isLoading || !detailRow ? (
            <p className="py-8 text-center text-sm text-gray-500">{t("list.loading")}</p>
          ) : !hasCandidate ? (
            <p className="py-6 text-sm text-amber-700">{t("detail.nothingToReview")}</p>
          ) : (
            <div className="flex flex-col gap-6">
              <section className="rounded-xl border border-gray-200 p-4">
                <h3 className="text-sm font-semibold text-gray-900">
                  {t("detail.candidateTitle")}
                </h3>
                {candidate ? (
                  <>
                    <p className="mt-1 text-xs text-gray-500">
                      {tPosts("review.revisionNumber", {
                        number: Number(candidate.revision_number ?? 0),
                      })}
                      {" · "}
                      {tPosts("review.submittedAt")}{" "}
                      {candidate.submitted_at ? dateTime(String(candidate.submitted_at)) : "—"}
                    </p>
                    {candidate.editorial_category ? (
                      <p className="mt-2 text-xs text-gray-500">
                        {t("detail.category")}:{" "}
                        {tPosts(`category.${String(candidate.editorial_category)}`)}
                      </p>
                    ) : null}
                    <div className="mt-3 max-h-72 overflow-y-auto">
                      <PostContent
                        content={String(candidate.content ?? "")}
                        media={toPreviewMedia(candidate.body_media)}
                      />
                    </div>
                    <MediaMetadataList
                      title={t("detail.mediaHeading")}
                      emptyLabel={t("detail.noImages")}
                      cover={{
                        file_id: candidate.cover_file_id ?? "",
                        alt_text: candidate.cover_alt_text ?? "",
                        caption: candidate.cover_caption ?? null,
                        source_url: candidate.cover_source_url ?? null,
                        credit: candidate.cover_credit ?? null,
                        license_info: candidate.cover_license_info ?? null,
                      }}
                      media={Array.isArray(candidate.body_media) ? candidate.body_media : []}
                    />
                  </>
                ) : (
                  <>
                    <p className="mt-1 text-xs text-gray-500">{t("table.kind_new")}</p>
                    <div className="mt-3 max-h-72 overflow-y-auto">
                      <PostContent
                        content={String(detailRow.content ?? "")}
                        media={toPreviewMedia(detailRow.body_images)}
                      />
                    </div>
                    <MediaMetadataList
                      title={t("detail.mediaHeading")}
                      emptyLabel={t("detail.noImages")}
                      cover={{
                        file_id:
                          (detailRow.cover as { file_id?: string } | null | undefined)
                            ?.file_id ?? "",
                        alt_text: detailRow.cover_alt_text ?? "",
                        caption: detailRow.cover_caption ?? null,
                        source_url: detailRow.cover_source_url ?? null,
                        credit: detailRow.cover_credit ?? null,
                        license_info: detailRow.cover_license_info ?? null,
                      }}
                      media={Array.isArray(detailRow.body_images) ? detailRow.body_images : []}
                    />
                  </>
                )}
              </section>

              {detailRow.status === "PUBLISHED" && (
                <section className="rounded-xl border border-gray-200 bg-gray-50 p-4">
                  <h3 className="text-sm font-semibold text-gray-900">
                    {t("detail.currentTitle")}
                  </h3>
                  <div className="mt-3 max-h-60 overflow-y-auto opacity-80">
                    <PostContent
                      content={String(detailRow.content ?? "")}
                      media={toPreviewMedia(detailRow.body_media)}
                    />
                  </div>
                  <MediaMetadataList
                    title={t("detail.mediaHeading")}
                    emptyLabel={t("detail.noImages")}
                    cover={{
                      file_id:
                        (detailRow.cover as { file_id?: string } | null | undefined)
                          ?.file_id ?? "",
                      alt_text: detailRow.cover_alt_text ?? "",
                      caption: detailRow.cover_caption ?? null,
                      source_url: detailRow.cover_source_url ?? null,
                      credit: detailRow.cover_credit ?? null,
                      license_info: detailRow.cover_license_info ?? null,
                    }}
                    media={Array.isArray(detailRow.body_media) ? detailRow.body_media : []}
                  />
                </section>
              )}

              {waiting && (
                <section className="flex flex-col gap-3">
                  <div className="flex flex-col gap-2">
                    <label htmlFor="review-reason">{t("detail.reasonLabel")}</label>
                    <Textarea
                      id="review-reason"
                      value={reason}
                      onChange={(event) => setReason(event.target.value)}
                      placeholder={t("detail.reasonPlaceholder")}
                      rows={3}
                      maxLength={2000}
                    />
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      disabled={reviewMutation.isPending}
                      onClick={() => void decide("approve")}
                    >
                      <CheckCircle2 className="size-4" /> {t("detail.approve")}
                    </Button>
                    <Button
                      variant="outline"
                      disabled={reviewMutation.isPending}
                      onClick={() => void decide("request_changes")}
                    >
                      <Undo2 className="size-4" /> {t("detail.requestChanges")}
                    </Button>
                    <Button
                      variant="outline"
                      className="text-red-700"
                      disabled={reviewMutation.isPending}
                      onClick={() => void decide("reject")}
                    >
                      <XCircle className="size-4" /> {t("detail.reject")}
                    </Button>
                    <Button
                      variant="ghost"
                      disabled={archiveMutation.isPending}
                      onClick={() => void handleArchive()}
                    >
                      <Archive className="size-4" /> {t("detail.archive")}
                    </Button>
                  </div>
                </section>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
