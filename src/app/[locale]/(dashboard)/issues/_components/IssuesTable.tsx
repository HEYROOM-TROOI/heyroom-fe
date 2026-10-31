"use client";

import { Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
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
import { useFormat } from "@/lib/i18n/use-format";
import type { Issue } from "../_types";
import type { BadgeVariant } from "@/components/ui/badge";

interface Props {
  issues: Issue[];
  statusConfig: Record<string, { labelKey: string; variant: BadgeVariant }>;
  priorityConfig: Record<string, { labelKey: string; variant: BadgeVariant }>;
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
  const t = useTranslations("operations");
  const fmt = useFormat();

  if (issues.length === 0) {
    return <EmptyState title={t("issues.list.emptyTitle")} />;
  }

  return (
    <>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{t("issues.list.colIncident")}</TableHead>
            <TableHead>{t("issues.list.colCategory")}</TableHead>
            <TableHead>{t("issues.list.colLocation")}</TableHead>
            <TableHead>{t("issues.list.colReporter")}</TableHead>
            <TableHead>{t("issues.list.colAssignment")}</TableHead>
            <TableHead>{t("issues.list.colPriority")}</TableHead>
            <TableHead>{t("issues.list.colStatus")}</TableHead>
            <TableHead>{t("issues.list.colTime")}</TableHead>
            <TableHead className="w-12" />
          </TableRow>
        </TableHeader>
        <TableBody>
          {issues.map((issue) => {
            const categoryKey = categoryLabel[issue.category];
            const priority = priorityConfig[issue.priority];
            const status = statusConfig[issue.status];

            return (
              <TableRow key={issue.id}>
                <TableCell className="max-w-48">
                  <p className="truncate font-medium text-gray-900">{issue.title}</p>
                </TableCell>
                <TableCell>
                  <span className="text-sm text-gray-600">
                    {categoryKey ? t(categoryKey) : issue.category}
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
                    <span className="text-sm text-gray-400 italic">
                      {t("issues.list.unassigned")}
                    </span>
                  )}
                </TableCell>
                <TableCell>
                  <Badge variant={priority?.variant ?? "default"}>
                    {priority ? t(priority.labelKey) : issue.priority}
                  </Badge>
                </TableCell>
                <TableCell>
                  <Badge variant={status?.variant ?? "default"}>
                    {status ? t(status.labelKey) : issue.status}
                  </Badge>
                </TableCell>
                <TableCell className="text-xs text-gray-500">
                  {fmt.dateTime(issue.createdAt)}
                </TableCell>
                <TableCell>
                  <Link href={`/issues/${issue.id}`}>
                    <Button variant="ghost" size="sm">
                      <Eye className="h-4 w-4" />
                    </Button>
                  </Link>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
      <Pagination
        meta={{ page, pageSize: 20, total: issues.length, totalPages: 1 }}
        onPageChange={onPageChange}
      />
    </>
  );
}
