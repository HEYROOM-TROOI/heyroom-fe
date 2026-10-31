"use client";

import { use, useState } from "react";
import { Link, useRouter } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { ArrowLeft, Pencil, Archive, Trash2, Image as ImageIcon } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { PostDetailContent } from "./_components/PostDetailContent";
import { PostDetailSidebar } from "./_components/PostDetailSidebar";
import type { PostDetailStatus, ExtendedPostDetail } from "../_types";
import { useGetPostById, useDeletePost, useUpdatePost } from "@/api/endpoints/posts";
import { getFileUrl } from "@/lib/utils/file-url";

function mapPostDetail(
  apiPost: Record<string, unknown> | null | undefined,
): ExtendedPostDetail {
  const id = String(apiPost?.id ?? apiPost?.uuid ?? "");
  const title = String(apiPost?.title ?? "");
  const content = String(apiPost?.content ?? "");
  const status = (apiPost?.status as PostDetailStatus) ?? "draft";

  const authorData = apiPost?.author as Record<string, unknown> | undefined;
  const author = String(
    authorData?.name ?? apiPost?.author_name ?? apiPost?.authorName ?? "Admin",
  );

  // Keep the raw target type; the label is resolved with t() at render time.
  const scope = String(apiPost?.target_type ?? apiPost?.targetType ?? "all");
  const targetIds = Array.isArray(apiPost?.target_ids ?? apiPost?.targetIds)
    ? (apiPost?.target_ids ?? apiPost?.targetIds)
    : [];

  const thumbnail = apiPost?.thumbnail as Record<string, unknown> | undefined;
  const thumbnailId = String(
    apiPost?.thumbnail_id ?? apiPost?.thumbnailId ?? thumbnail?.id ?? "",
  );

  return {
    id,
    title,
    content,
    status,
    author,
    scope,
    visibility: scope === "all" ? "public" : "private",
    isFeatured: Boolean(apiPost?.is_featured ?? apiPost?.isFeatured),
    buildingIds: scope === "building" ? (targetIds as string[]) : undefined,
    roomIds: scope === "room" ? (targetIds as string[]) : undefined,
    publishedAt: String(apiPost?.published_at ?? apiPost?.publishedAt ?? ""),
    tags: Array.isArray(apiPost?.tags) ? (apiPost.tags as string[]) : [],
    thumbnailId: thumbnailId || undefined,
  };
}

export default function PostDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const t = useTranslations("content");
  const { id } = use(params);
  const router = useRouter();
  const [confirmOpen, setConfirmOpen] = useState(false);

  const {
    data: apiResponse,
    isLoading,
    isError,
    refetch,
  } = useGetPostById(id, {
    query: {
      enabled: Boolean(id),
    },
  });

  const deleteMutation = useDeletePost();
  const updateMutation = useUpdatePost();

  const rawResponse = apiResponse as unknown as Record<string, Record<string, unknown>>;

  const rawPost = (rawResponse?.data?.data ?? rawResponse?.data ?? rawResponse) as
    | Record<string, unknown>
    | undefined;

  const post = rawPost && (rawPost.id || rawPost.uuid) ? mapPostDetail(rawPost) : null;

  const imageUrl = post?.thumbnailId ? getFileUrl(post.thumbnailId) : undefined;

  const handleArchive = async () => {
    try {
      await updateMutation.mutateAsync({ id, data: { status: "archived" } });
      await refetch();
    } catch (err) {
      console.error(err);
      alert(t("posts.messages.archiveFailed"));
    }
  };

  const handleDelete = async () => {
    try {
      await deleteMutation.mutateAsync({ id });
      router.push("/posts");
    } catch (err) {
      console.error(err);
      alert(t("posts.messages.deleteFailed"));
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t("posts.detail.title")}
        description={t("posts.detail.idLabel", { id })}
        actions={
          <div className="flex gap-2">
            <Link href="/posts">
              <Button variant="outline" leftIcon={<ArrowLeft className="h-4 w-4" />}>
                {t("posts.actions.back")}
              </Button>
            </Link>

            <Button
              variant="outline"
              leftIcon={<Archive className="h-4 w-4" />}
              onClick={handleArchive}
            >
              {t("posts.actions.archive")}
            </Button>

            <Button
              variant="outline"
              leftIcon={<Trash2 className="h-4 w-4" />}
              onClick={() => setConfirmOpen(true)}
            >
              {t("posts.actions.delete")}
            </Button>

            <Link href={`/posts/${id}/edit`}>
              <Button leftIcon={<Pencil className="h-4 w-4" />}>
                {t("posts.actions.edit")}
              </Button>
            </Link>
          </div>
        }
      />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="flex flex-col gap-6 xl:col-span-2">
          {isLoading && (
            <div className="text-sm text-gray-500">{t("posts.detail.loading")}</div>
          )}

          {isError && (
            <div className="text-sm text-red-500">{t("posts.detail.loadError")}</div>
          )}

          {post && (
            <>
              <PostDetailContent post={post} />

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base font-medium">
                    <ImageIcon className="h-4 w-4 text-gray-500" />
                    {t("posts.detail.attachments")}
                  </CardTitle>
                </CardHeader>

                <CardContent>
                  {imageUrl ? (
                    <div className="relative flex max-h-[500px] min-h-[300px] items-center justify-center overflow-hidden rounded-lg border border-gray-200 bg-gray-50 p-4">
                      <img
                        src={imageUrl}
                        alt={t("posts.detail.attachmentAlt")}
                        className="max-h-[460px] max-w-full rounded-md object-contain"
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                        }}
                      />
                    </div>
                  ) : (
                    <div className="flex min-h-32 flex-col items-center justify-center rounded-lg border border-dashed border-gray-200 text-sm text-gray-400">
                      <ImageIcon className="mb-2 h-6 w-6 text-gray-300" />
                      <p>{t("posts.detail.noAttachments")}</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </>
          )}
        </div>

        <div>{post && <PostDetailSidebar post={post} />}</div>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        onConfirm={handleDelete}
        onOpenChange={setConfirmOpen}
        variant="delete"
        isLoading={deleteMutation.isPending}
        title={t("posts.dialog.deleteTitle")}
        description={t("posts.dialog.deleteDescription")}
      />
    </div>
  );
}
