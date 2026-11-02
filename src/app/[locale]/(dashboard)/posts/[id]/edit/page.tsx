"use client";

import { use, useMemo } from "react";
import { useTranslations } from "next-intl";
import { PageHeader } from "@/components/layout/page-header";
import { useGetMyPostById } from "@/api/endpoints/posts";
import { PostEditorForm } from "../../_components/PostEditorForm";

export default function PostEditPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const t = useTranslations("content.posts");

  const { data, isLoading, isError } = useGetMyPostById(id);
  const row = useMemo(
    () => (data as unknown as { data?: Record<string, unknown> } | undefined)?.data ?? null,
    [data],
  );

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={t("form.editTitle")} description={t("list.description")} />
      {isError || (data !== undefined && !row) ? (
        <p
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          {t("list.loadError")}
        </p>
      ) : isLoading || !row ? (
        <p className="py-12 text-center text-sm text-gray-500">{t("list.loading")}</p>
      ) : (
        <PostEditorForm
          mode="edit"
          postId={id}
          initialRow={row}
          isPublished={row.status === "PUBLISHED"}
          pendingRevision={Boolean(row.pending_revision)}
          slug={(row.slug as string | null) ?? null}
        />
      )}
    </div>
  );
}
