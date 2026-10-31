"use client";

import { Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { useState, useMemo } from "react";
import { Plus, Search } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useDebounce } from "@/lib/hooks";
import { PostsTable } from "./_components/PostsTable";
import { POST_STATUS_CONFIG } from "./_types";
import { useGetPosts, useDeletePost, useUpdatePost } from "@/api/endpoints/posts";
import type { Post as UIPost } from "./_types";

export default function PostsPage() {
  const t = useTranslations("content");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [postToDelete, setPostToDelete] = useState<string | null>(null);
  const debouncedSearch = useDebounce(search);

  const statusOptions = useMemo(
    () => [
      { value: "", label: t("posts.filter.all") },
      { value: "published", label: t("posts.filter.published") },
      { value: "draft", label: t("posts.filter.draft") },
      { value: "archived", label: t("posts.filter.archived") },
    ],
    [t],
  );

  const postParams = useMemo(() => {
    return {
      pageSize: 100,
      page: 1,
      filters: statusFilter ? `deleted_at==null,status==${statusFilter}` : "deleted_at==null",
    };
  }, [statusFilter]);

  const {
    data: apiResponse,
    isLoading,
    isError,
    refetch,
  } = useGetPosts(postParams as Record<string, unknown>);

  const deleteMutation = useDeletePost();
  const updateMutation = useUpdatePost();

  const posts: UIPost[] = useMemo(() => {
    const rawData = apiResponse as unknown as Record<string, Record<string, unknown>>;
    const rows = Array.isArray(rawData?.rows)
      ? rawData.rows
      : Array.isArray(rawData?.data?.rows)
        ? (rawData.data.rows as unknown[])
        : [];

    return rows.map((item) => {
      const r = item as Record<string, unknown>;
      const targetType = String(r.target_type ?? r.targetType ?? "all");
      const targetIds = (r.target_ids ?? r.targetIds ?? []) as string[];

      const thumbnailId =
        (r.thumbnail_id ?? r.thumbnailId)
          ? String(r.thumbnail_id ?? r.thumbnailId)
          : undefined;

      return {
        id: String(r.id ?? ""),
        title: String(r.title ?? ""),
        status: String(r.status ?? "published").toLowerCase() as UIPost["status"],
        author: String(r.author_name ?? r.authorName ?? "Admin"),
        // Keep the raw target type; the label is resolved with t() at render.
        scope: targetType,
        visibility: targetType === "all" ? "public" : "private",
        isFeatured: Boolean(r.is_featured ?? r.isFeatured),
        buildingIds: targetType === "building" ? targetIds : undefined,
        roomIds: targetType === "room" ? targetIds : undefined,
        publishedAt: (r.published_at ??
          r.publishedAt ??
          r.created_at ??
          r.createdAt ??
          null) as string | null,
        imageUrl: undefined,
        fileIds: thumbnailId ? [thumbnailId] : [],
      };
    });
  }, [apiResponse]);

  const filtered = useMemo(() => {
    return posts.filter((p) => {
      const keyword = debouncedSearch.trim().toLowerCase();
      return !keyword || p.title.toLowerCase().includes(keyword);
    });
  }, [posts, debouncedSearch]);

  const handleDeletePost = async (id: string) => {
    setPostToDelete(id);
  };

  const confirmDelete = async () => {
    if (!postToDelete) return;
    try {
      await deleteMutation.mutateAsync({ id: postToDelete });
      await refetch();
      setPostToDelete(null);
    } catch (err: unknown) {
      console.error("DELETE POST ERROR:", err);
      alert(t("posts.messages.deleteFailed"));
    }
  };

  const handleArchivePost = async (id: string) => {
    try {
      await updateMutation.mutateAsync({ id, data: { status: "archived" } });
      await refetch();
    } catch (err) {
      console.error(err);
      alert(t("posts.messages.archiveFailed"));
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t("posts.list.title")}
        description={t("posts.list.description")}
        actions={
          <Link href="/posts/create">
            <Button leftIcon={<Plus className="h-4 w-4" />}>
              {t("posts.list.createButton")}
            </Button>
          </Link>
        }
      />

      <div className="flex flex-wrap gap-3">
        <Input
          placeholder={t("posts.list.searchPlaceholder")}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          leftElement={<Search className="h-4 w-4" />}
          className="w-72"
        />

        <Select
          options={statusOptions}
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="w-40"
        />
      </div>

      {isLoading && <div className="text-sm text-gray-500">{t("posts.list.loading")}</div>}
      {isError && <div className="text-sm text-red-500">{t("posts.list.loadError")}</div>}

      <div className="rounded-lg border border-gray-200 bg-white">
        <PostsTable
          posts={filtered}
          statusConfig={POST_STATUS_CONFIG}
          onDelete={handleDeletePost}
          onArchive={handleArchivePost}
        />
      </div>

      <ConfirmDialog
        open={!!postToDelete}
        onConfirm={confirmDelete}
        onOpenChange={(open) => !open && setPostToDelete(null)}
        variant="delete"
        isLoading={deleteMutation.isPending}
        title={t("posts.dialog.deleteTitle")}
        description={t("posts.dialog.deleteDescription")}
      />
    </div>
  );
}
