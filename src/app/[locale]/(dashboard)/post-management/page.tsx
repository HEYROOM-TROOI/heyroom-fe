"use client";

import { useEffect, useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { Archive, ExternalLink, RefreshCw, Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Pagination } from "@/components/ui/pagination";
import { Select } from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  getGetAdminPostsQueryKey,
  useArchiveAdminPost,
  useGetAdminPosts,
} from "@/api/endpoints/posts";
import type { AdminPostListItem } from "@/api/models";
import { toast } from "@/lib/utils/toast";
import { useFormat } from "@/lib/i18n/use-format";
import {
  POST_STATUS_CONFIG,
  type EditorialCategory,
  type PostModerationStatus,
} from "../posts/_types";

const PAGE_SIZE = 20;
type StatusFilter = "" | PostModerationStatus;

export default function PostManagementPage() {
  const t = useTranslations("content.postManagement");
  const tPosts = useTranslations("content.posts");
  const queryClient = useQueryClient();
  const { dateTime } = useFormat();
  const [status, setStatus] = useState<StatusFilter>("");
  const [search, setSearch] = useState("");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [archiveTarget, setArchiveTarget] = useState<AdminPostListItem | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setQ(search.trim());
      setPage(1);
    }, 400);
    return () => clearTimeout(timer);
  }, [search]);

  const params = useMemo(
    () => ({
      page,
      pageSize: PAGE_SIZE,
      ...(status ? { status } : {}),
      ...(q ? { q } : {}),
    }),
    [page, q, status],
  );
  const listQuery = useGetAdminPosts(params);
  const archiveMutation = useArchiveAdminPost();

  const payload = (
    listQuery.data as unknown as
      | {
          data?: {
            count?: number;
            rows?: AdminPostListItem[];
            page?: number;
            pageSize?: number;
          };
        }
      | undefined
  )?.data;
  const rows = payload?.rows ?? [];
  const total = payload?.count ?? 0;

  const statusOptions = [
    { value: "", label: t("filterAll") },
    ...Object.keys(POST_STATUS_CONFIG).map((value) => ({
      value,
      label: tPosts(`status.${value}`),
    })),
  ];

  const handleArchive = async () => {
    if (!archiveTarget) return;
    try {
      await archiveMutation.mutateAsync({ id: archiveTarget.id });
      toast.success(t("archiveSuccess"));
      setArchiveTarget(null);
      void queryClient.invalidateQueries({ queryKey: getGetAdminPostsQueryKey() });
      void queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    } catch {
      // error toast comes from the shared handler
    }
  };

  const renderActions = (row: AdminPostListItem) => (
    <div className="flex items-center gap-2">
      {row.status === "PUBLISHED" && row.slug ? (
        <a
          href={`/vi/blog/${row.slug}`}
          target="_blank"
          rel="noreferrer"
          className="inline-flex min-h-9 items-center gap-1 text-sm font-medium text-[#123b70] underline-offset-4 hover:underline"
        >
          <ExternalLink className="size-3.5" /> {t("viewPublic")}
        </a>
      ) : null}
      {row.status === "PUBLISHED" ? (
        <Button variant="outline" size="sm" onClick={() => setArchiveTarget(row)}>
          <Archive className="size-3.5" /> {t("archive")}
        </Button>
      ) : null}
    </div>
  );

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-[-0.03em] text-gray-900">
            {t("title")}
          </h1>
          <p className="mt-1 text-sm text-gray-600">{t("description")}</p>
        </div>
        <div data-filters="" className="flex flex-wrap items-center gap-3 max-sm:w-full">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-gray-400" />
            <Input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={t("searchPlaceholder")}
              aria-label={t("searchPlaceholder")}
              className="w-56 pl-9"
            />
          </div>
          <Select
            value={status}
            onChange={(event) => {
              setStatus(event.target.value as StatusFilter);
              setPage(1);
            }}
            options={statusOptions}
            aria-label={t("filterAll")}
            className="w-48"
          />
          <Button variant="outline" onClick={() => void listQuery.refetch()}>
            <RefreshCw className="size-4" /> {t("refresh")}
          </Button>
        </div>
      </div>

      {listQuery.isError ? (
        <p
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          {t("loadError")}
        </p>
      ) : listQuery.isLoading ? (
        <div className="flex flex-col gap-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-12 animate-pulse rounded bg-gray-200" />
          ))}
        </div>
      ) : rows.length === 0 ? (
        <EmptyState title={t("empty")} />
      ) : (
        <>
          <ul className="divide-y divide-slate-100 md:hidden">
            {rows.map((row) => (
              <li key={row.id} className="py-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate font-medium text-gray-900">{row.title}</p>
                    <p className="mt-0.5 truncate text-xs text-gray-500">
                      {row.author_name ?? "—"}
                      {row.editorial_category
                        ? ` · ${tPosts(`category.${row.editorial_category as EditorialCategory}`)}`
                        : ""}
                    </p>
                  </div>
                  <Badge
                    variant={POST_STATUS_CONFIG[row.status as PostModerationStatus].variant}
                  >
                    {tPosts(`status.${row.status}`)}
                  </Badge>
                </div>
                <div className="mt-2 flex items-end justify-between gap-3">
                  <p className="text-xs text-gray-500">
                    {t("updatedAt")}: {dateTime(row.updated_at)}
                  </p>
                  {renderActions(row)}
                </div>
              </li>
            ))}
          </ul>
          <div className="hidden md:block">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t("colTitle")}</TableHead>
                  <TableHead>{t("colAuthor")}</TableHead>
                  <TableHead>{t("colCategory")}</TableHead>
                  <TableHead>{t("colStatus")}</TableHead>
                  <TableHead>{t("colUpdated")}</TableHead>
                  <TableHead className="w-44">{t("colActions")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((row) => (
                  <TableRow key={row.id}>
                    <TableCell className="max-w-64">
                      <span className="block truncate font-medium text-gray-900">
                        {row.title}
                      </span>
                      {row.has_pending_revision && (
                        <span className="text-xs text-amber-600">{t("pendingRevision")}</span>
                      )}
                    </TableCell>
                    <TableCell>{row.author_name ?? "—"}</TableCell>
                    <TableCell>
                      {row.editorial_category
                        ? tPosts(`category.${row.editorial_category as EditorialCategory}`)
                        : "—"}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          POST_STATUS_CONFIG[row.status as PostModerationStatus].variant
                        }
                      >
                        {tPosts(`status.${row.status}`)}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-gray-600">{dateTime(row.updated_at)}</TableCell>
                    <TableCell>{renderActions(row)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          <Pagination
            meta={{
              page,
              pageSize: PAGE_SIZE,
              total,
              totalPages: Math.max(1, Math.ceil(total / PAGE_SIZE)),
            }}
            onPageChange={setPage}
          />
        </>
      )}

      <ConfirmDialog
        open={archiveTarget !== null}
        onOpenChange={(open) => {
          if (!open) setArchiveTarget(null);
        }}
        variant="warning"
        title={t("archiveTitle")}
        description={t("archiveDescription", { title: archiveTarget?.title ?? "" })}
        confirmLabel={t("archive")}
        isLoading={archiveMutation.isPending}
        onConfirm={() => void handleArchive()}
      />
    </div>
  );
}
