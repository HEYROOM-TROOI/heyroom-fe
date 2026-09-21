import Link from "next/link";
import { Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import { EmptyState } from "@/components/ui/empty-state";
import { Pagination } from "@/components/ui/pagination";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import { formatDateTime } from "@/lib/utils";
import type { Issue } from "../_types";
import type { BadgeVariant } from "@/components/ui/badge";

interface Props {
  issues: Issue[];
  statusConfig: Record<string, { label: string; variant: BadgeVariant }>;
  priorityConfig: Record<string, { label: string; variant: BadgeVariant }>;
  categoryLabel: Record<string, string>;
  page: number;
  onPageChange: (page: number) => void;
}

export function IssuesTable({
  issues,
  statusConfig,
  priorityConfig,
  categoryLabel,
  page,
  onPageChange,
}: Props) {
  if (issues.length === 0) {
    return <EmptyState title="Không tìm thấy sự cố" />;
  }

  return (
    <>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Sự cố</TableHead>
            <TableHead>Loại</TableHead>
            <TableHead>Nơi xảy ra</TableHead>
            <TableHead>Người báo</TableHead>
            <TableHead>Phân công</TableHead>
            <TableHead>Mức độ</TableHead>
            <TableHead>Trạng thái</TableHead>
            <TableHead>Thời gian</TableHead>
            <TableHead className="w-12" />
          </TableRow>
        </TableHeader>
        <TableBody>
          {issues.map((issue) => (
            <TableRow key={issue.id}>
              <TableCell className="max-w-48">
                <p className="truncate font-medium text-gray-900">{issue.title}</p>
              </TableCell>
              <TableCell>
                <span className="text-sm text-gray-600">
                  {categoryLabel[issue.category] ?? issue.category}
                </span>
              </TableCell>
              <TableCell>
                <span className="font-medium">{issue.room}</span>
                <span className="text-gray-500"> · {issue.building}</span>
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-2">
                  <Avatar name={issue.reporter} size="sm" />
                  <span className="text-sm">{issue.reporter}</span>
                </div>
              </TableCell>
              <TableCell>
                {issue.assignee ? (
                  <span className="text-sm text-gray-700">{issue.assignee}</span>
                ) : (
                  <span className="text-sm text-gray-400 italic">Chưa giao</span>
                )}
              </TableCell>
              <TableCell>
                <Badge variant={priorityConfig[issue.priority].variant}>
                  {priorityConfig[issue.priority].label}
                </Badge>
              </TableCell>
              <TableCell>
                <Badge variant={statusConfig[issue.status].variant}>
                  {statusConfig[issue.status].label}
                </Badge>
              </TableCell>
              <TableCell className="text-xs text-gray-500">
                {formatDateTime(issue.createdAt)}
              </TableCell>
              <TableCell>
                <Link href={`/issues/${issue.id}`}>
                  <Button variant="ghost" size="sm">
                    <Eye className="h-4 w-4" />
                  </Button>
                </Link>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <Pagination
        meta={{ page, pageSize: 20, total: issues.length, totalPages: 1 }}
        onPageChange={onPageChange}
      />
    </>
  );
}
