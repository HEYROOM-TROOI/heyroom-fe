"use client";

import { Archive, ExternalLink, Pencil, SendHorizonal } from "lucide-react";
import { useTranslations } from "next-intl";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Link } from "@/i18n/navigation";
import { useFormat } from "@/lib/i18n/use-format";
import {
  EDITABLE_STATUSES,
  POST_STATUS_CONFIG,
  SUBMITTABLE_STATUSES,
  type OwnerPostRow,
  type PostsTableProps,
} from "../_types";

export function PostsTable({ posts, onArchive, onSubmit, busyId }: PostsTableProps) {
  const t = useTranslations("content.posts");
  const { dateTime } = useFormat();

  if (posts.length === 0) {
    return (
      <EmptyState
        title={t("list.empty")}
        description={t("list.description")}
        action={
          <Link
            href="/posts/create"
            className="inline-flex items-center justify-center rounded-full bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800"
          >
            {t("list.createButton")}
          </Link>
        }
      />
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-gray-200">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{t("table.title")}</TableHead>
            <TableHead>{t("table.category")}</TableHead>
            <TableHead>{t("table.status")}</TableHead>
            <TableHead>{t("table.reviewNote")}</TableHead>
            <TableHead>{t("table.updated")}</TableHead>
            <TableHead className="text-right">{t("table.actions")}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {posts.map((post) => {
            const config = POST_STATUS_CONFIG[post.status] ?? POST_STATUS_CONFIG.DRAFT;
            const canEdit =
              EDITABLE_STATUSES.includes(post.status) || post.status === "PUBLISHED";
            const canSubmit =
              SUBMITTABLE_STATUSES.includes(post.status) ||
              (post.status === "PUBLISHED" && post.hasPendingRevision);
            const canArchive = post.status === "PUBLISHED";
            return (
              <TableRow key={post.id}>
                <TableCell className="max-w-64">
                  <p className="truncate font-medium text-gray-900">{post.title}</p>
                  {post.slug && post.status === "PUBLISHED" && (
                    <a
                      href={`/vi/blog/${post.slug}`}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-1 inline-flex items-center gap-1 text-xs text-blue-700 hover:underline"
                    >
                      {t("actions.viewPublic")} <ExternalLink className="size-3" />
                    </a>
                  )}
                </TableCell>
                <TableCell className="text-sm text-gray-600">
                  {t(`category.${post.editorial_category}`)}
                </TableCell>
                <TableCell>
                  <Badge variant={config.variant}>{t(config.labelKey)}</Badge>
                  {post.status === "PUBLISHED" && post.hasPendingRevision && (
                    <p className="mt-1 text-xs text-amber-700">
                      {t("review.pendingRevisionTitle")}
                    </p>
                  )}
                </TableCell>
                <TableCell className="max-w-56">
                  <p className="line-clamp-2 text-sm text-gray-600">
                    {post.review_note ?? t("table.noNote")}
                  </p>
                </TableCell>
                <TableCell className="text-sm whitespace-nowrap text-gray-600">
                  {dateTime(post.updated_at)}
                </TableCell>
                <TableCell>
                  <div className="flex justify-end gap-2">
                    {canEdit && (
                      <Button asChild variant="ghost" size="sm">
                        <Link href={`/posts/${post.id}/edit`}>
                          <Pencil className="size-4" />
                          <span className="sr-only sm:not-sr-only">{t("actions.edit")}</span>
                        </Link>
                      </Button>
                    )}
                    {canSubmit && (
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={busyId === post.id}
                        onClick={() => onSubmit(post.id)}
                      >
                        <SendHorizonal className="size-4" />
                        {t("actions.submit")}
                      </Button>
                    )}
                    {canArchive && (
                      <Button
                        variant="ghost"
                        size="sm"
                        disabled={busyId === post.id}
                        onClick={() => onArchive(post.id)}
                        className="text-red-700 hover:text-red-800"
                      >
                        <Archive className="size-4" />
                        <span className="sr-only lg:not-sr-only">{t("actions.archive")}</span>
                      </Button>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
