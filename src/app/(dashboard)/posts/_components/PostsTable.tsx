import Link from "next/link";
import { Eye, Pencil, Archive, Star, Lock, Globe, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import { EmptyState } from "@/components/ui/empty-state";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import { formatDateTime } from "@/lib/utils";
import type { Post, PostsTableProps } from "../_types";

function TableCellImage({ post }: { post: Post }) {
  const rawPost = post as unknown as Record<string, unknown>;

  const targetThumbnailId =
    rawPost.thumbnailId ||
    rawPost.thumbnail_id ||
    (Array.isArray(rawPost.fileIds) ? rawPost.fileIds[0] : undefined) ||
    (rawPost.thumbnail && typeof rawPost.thumbnail === "object"
      ? (rawPost.thumbnail as Record<string, unknown>).id
      : undefined);

  if (!targetThumbnailId) {
    return <span className="text-sm text-gray-400">—</span>;
  }

  const thumbnailObj =
    rawPost.thumbnail && typeof rawPost.thumbnail === "object"
      ? (rawPost.thumbnail as Record<string, unknown>)
      : null;

  const rawUrl = thumbnailObj?.url || thumbnailObj?.path;

  const finalUrl =
    rawUrl &&
    String(rawUrl).trim() !== "" &&
    String(rawUrl) !== "undefined" &&
    String(rawUrl) !== "null"
      ? String(rawUrl)
      : `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000"}/api/v1/files/${targetThumbnailId}/content?mode=view`;

  return (
    <div className="relative flex h-12 w-16 items-center justify-center overflow-hidden rounded border border-gray-100 bg-gray-50 shadow-sm">
      <img
        src={finalUrl}
        alt={post.title}
        className="h-full w-full object-cover transition-all hover:scale-105"
        onError={(e) => {
          e.currentTarget.style.display = "none";
        }}
      />
    </div>
  );
}

export function PostsTable({ posts, statusConfig, onDelete, onArchive }: PostsTableProps) {
  const sortedPosts = [...posts].sort((a, b) => {
    if (a.isFeatured !== b.isFeatured) {
      return a.isFeatured ? -1 : 1;
    }
    const dateA = a.publishedAt ? new Date(a.publishedAt).getTime() : 0;
    const dateB = b.publishedAt ? new Date(b.publishedAt).getTime() : 0;
    return dateB - dateA;
  });

  if (sortedPosts.length === 0) {
    return <EmptyState title="Không tìm thấy bài đăng" />;
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Tiêu đề</TableHead>
          <TableHead>Người đăng</TableHead>
          <TableHead>Phạm vi</TableHead>
          <TableHead>Trạng thái</TableHead>
          <TableHead>Thời gian</TableHead>
          <TableHead className="w-28" />
        </TableRow>
      </TableHeader>
      <TableBody>
        {posts.map((post) => {
          const status = statusConfig[post.status];
          return (
            <TableRow key={post.id}>
              <TableCell className="max-w-xs">
                <p className="truncate font-medium text-gray-900">{post.title}</p>
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-2">
                  <Avatar name={post.author} size="sm" />
                  <span className="text-sm">{post.author}</span>
                </div>
              </TableCell>
              <TableCell>
                <span className="text-sm text-gray-600">{post.scope}</span>
              </TableCell>
              <TableCell>
                <Badge variant={status.variant}>{status.label}</Badge>
              </TableCell>
              <TableCell className="text-sm text-gray-500">
                {post.publishedAt ? formatDateTime(post.publishedAt) : "—"}
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-1">
                  <Link href={`/posts/${post.id}`}>
                    <Button variant="ghost" size="sm">
                      <Eye className="h-4 w-4" />
                    </Button>
                  </Link>
                  <Link href={`/posts/${post.id}/edit`}>
                    <Button variant="ghost" size="sm">
                      <Pencil className="h-4 w-4" />
                    </Button>
                  </Link>
                  {post.status === "published" && (
                    <Button variant="ghost" size="sm">
                      <Archive className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}
