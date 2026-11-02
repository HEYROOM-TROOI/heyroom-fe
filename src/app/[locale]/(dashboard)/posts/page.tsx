"use client";

import { useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { Plus, Search } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Link } from "@/i18n/navigation";
import { useArchiveMyPost, useGetMyPosts, useSubmitMyPost } from "@/api/endpoints/posts";
import { useDebounce } from "@/lib/hooks";
import { PostsTable } from "./_components/PostsTable";
import { STATUS_FILTERS, type OwnerPostRow, type PostModerationStatus } from "./_types";

type ConfirmState = { kind: "submit" | "archive"; id: string; title: string } | null;

export default function PostsPage() {
  const t = useTranslations("content.posts");
  const queryClient = useQueryClient();
  const [status, setStatus] = useState<PostModerationStatus | "">("");
  const [search, setSearch] = useState("");
  const [confirm, setConfirm] = useState<ConfirmState>(null);
  const debouncedSearch = useDebounce(search);

  const params = useMemo(
    () => ({
      page: 1,
      pageSize: 50,
      ...(status ? { status } : {}),
      ...(debouncedSearch.trim() ? { q: debouncedSearch.trim() } : {}),
    }),
    [status, debouncedSearch],
  );

  const { data, isLoading, isError, refetch } = useGetMyPosts(params);
  const submitMutation = useSubmitMyPost();
  const archiveMutation = useArchiveMyPost();

  const rows: OwnerPostRow[] = useMemo(() => {
    const payload = (data as unknown as { data?: { rows?: unknown[] } } | undefined)?.data;
    if (!payload?.rows) return [];
    return (payload.rows as Array<Record<string, unknown>>).map((row) => ({
      id: String(row.id ?? ""),
      slug: (row.slug as string | null) ?? null,
      title: String(row.title ?? ""),
      status: row.status as OwnerPostRow["status"],
      editorial_category: row.editorial_category as OwnerPostRow["editorial_category"],
      coverUrl: null,
      author_display_name: (row.author_display_name as string | null) ?? null,
      published_at: (row.published_at as string | null) ?? null,
      submitted_at: (row.submitted_at as string | null) ?? null,
      reviewed_at: (row.reviewed_at as string | null) ?? null,
      review_note: (row.review_note as string | null) ?? null,
      hasPendingRevision: Boolean(row.pending_revision),
      updated_at: String(row.updated_at ?? ""),
    }));
  }, [data]);

  const busy = submitMutation.isPending || archiveMutation.isPending;

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ["posts"] });
    void refetch();
  };

  const handleConfirm = async () => {
    if (!confirm) return;
    try {
      if (confirm.kind === "submit") {
        await submitMutation.mutateAsync({ id: confirm.id });
      } else {
        await archiveMutation.mutateAsync({ id: confirm.id });
      }
    } finally {
      setConfirm(null);
      invalidate();
    }
  };

  const statusOptions = [
    { value: "", label: t("filter.all") },
    ...STATUS_FILTERS.map((value) => ({ value, label: t(`filter.${value}`) })),
  ];

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t("list.title")}
        description={t("list.description")}
        actions={
          <Button asChild>
            <Link href="/posts/create">
              <Plus className="size-4" /> {t("list.createButton")}
            </Link>
          </Button>
        }
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1 sm:max-w-xs">
          <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-gray-400" />
          <Input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder={t("list.searchPlaceholder")}
            aria-label={t("list.searchPlaceholder")}
            className="pl-9"
          />
        </div>
        <Select
          value={status}
          onChange={(event) => setStatus(event.target.value as PostModerationStatus | "")}
          options={statusOptions}
          aria-label={t("table.status")}
          className="sm:w-56"
        />
      </div>

      {isError ? (
        <p
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          {t("list.loadError")}
        </p>
      ) : isLoading ? (
        <p className="py-12 text-center text-sm text-gray-500">{t("list.loading")}</p>
      ) : (
        <PostsTable
          posts={rows}
          busyId={busy ? "__busy__" : null}
          onSubmit={(id) => {
            const post = rows.find((row) => row.id === id);
            setConfirm({ kind: "submit", id, title: post?.title ?? "" });
          }}
          onArchive={(id) => {
            const post = rows.find((row) => row.id === id);
            setConfirm({ kind: "archive", id, title: post?.title ?? "" });
          }}
        />
      )}

      <ConfirmDialog
        open={confirm !== null}
        onOpenChange={(open) => {
          if (!open) setConfirm(null);
        }}
        variant={confirm?.kind === "archive" ? "delete" : "warning"}
        title={
          confirm?.kind === "archive"
            ? t("actions.archiveConfirmTitle")
            : t("actions.submitConfirmTitle")
        }
        description={
          confirm?.kind === "archive"
            ? t("actions.archiveConfirmBody")
            : t("actions.submitConfirmBody")
        }
        confirmLabel={confirm?.kind === "archive" ? t("actions.archive") : t("actions.submit")}
        cancelLabel={t("actions.cancel")}
        isLoading={busy}
        onConfirm={handleConfirm}
      />
    </div>
  );
}
