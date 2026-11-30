"use client";

import { Link, usePathname } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { Pagination } from "@/components/ui/pagination";
import { workspaceFromPath, workspaceHref } from "@/lib/auth/workspace-routes";
import { useFormat } from "@/lib/i18n/use-format";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import type { Bill } from "../_types";
import type { BadgeVariant } from "@/components/ui/badge";
import type { PaginationMeta } from "@/lib/types";

interface Props {
  bills: Bill[];
  statusConfig: Record<string, { label: string; variant: BadgeVariant }>;
  page: number;
  onPageChange: (page: number) => void;
  isLoading?: boolean;
  meta?: PaginationMeta;
}

export function BillsTable({
  bills,
  statusConfig,
  page,
  onPageChange,
  isLoading,
  meta,
}: Props) {
  const t = useTranslations("billing");
  const fmt = useFormat();
  const pathname = usePathname();
  const workspace = workspaceFromPath(pathname);
  const rowHref = (href: string) => (workspace ? workspaceHref(workspace, href) : href);
  if (isLoading) {
    return (
      <div className="flex flex-col gap-4 p-5">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="h-10 w-full animate-pulse rounded bg-gray-200" />
        ))}
      </div>
    );
  }

  if (bills.length === 0) {
    return <EmptyState title={t("billsList.empty")} />;
  }

  const paginationMeta: PaginationMeta = meta ?? {
    page,
    pageSize: 20,
    total: bills.length,
    totalPages: 1,
  };

  return (
    <>
      <ul className="divide-y divide-slate-100 md:hidden">
        {bills.map((bill) => {
          const status = statusConfig[bill.status];
          return (
            <li key={bill.id} className="p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-medium text-gray-900">{bill.period}</p>
                  <p className="mt-0.5 truncate text-xs text-gray-500">
                    {bill.room} · {bill.building}
                  </p>
                </div>
                <Badge variant={status.variant}>{status.label}</Badge>
              </div>
              <div className="mt-3 flex items-end justify-between gap-3">
                <div>
                  <p className="font-semibold">{fmt.vnd(bill.total)}</p>
                  <p className="mt-0.5 text-xs text-gray-500">
                    {t("billsList.cardDueOn", { date: fmt.date(bill.dueDate) })}
                  </p>
                </div>
                <Link
                  href={rowHref(`/bills/${bill.id}`)}
                  className="inline-flex min-h-10 items-center text-sm font-medium text-[#123b70] underline-offset-4 hover:underline"
                >
                  {t("billsList.cardViewDetail")}
                </Link>
              </div>
            </li>
          );
        })}
      </ul>
      <div className="hidden md:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t("billsList.colCode")}</TableHead>
              <TableHead>{t("billsList.colResident")}</TableHead>
              <TableHead>{t("billsList.colLocation")}</TableHead>
              <TableHead>{t("billsList.colPeriod")}</TableHead>
              <TableHead>{t("billsList.colDue")}</TableHead>
              <TableHead className="text-right">{t("billsList.colTotal")}</TableHead>
              <TableHead>{t("billsList.colStatus")}</TableHead>
              <TableHead className="w-16" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {bills.map((bill) => {
              const status = statusConfig[bill.status];
              return (
                <TableRow key={bill.id}>
                  <TableCell className="font-mono text-xs font-medium">
                    {bill.invoiceNumber}
                  </TableCell>
                  <TableCell className="font-medium text-gray-900">{bill.tenant}</TableCell>
                  <TableCell>
                    <span className="font-medium">{bill.room}</span>
                    <span className="text-gray-500"> · {bill.building}</span>
                  </TableCell>
                  <TableCell className="text-gray-600">{bill.period}</TableCell>
                  <TableCell>{fmt.date(bill.dueDate)}</TableCell>
                  <TableCell className="text-right font-semibold">
                    {fmt.vnd(bill.total)}
                  </TableCell>
                  <TableCell>
                    <Badge variant={status.variant}>{status.label}</Badge>
                  </TableCell>
                  <TableCell>
                    <Link href={rowHref(`/bills/${bill.id}`)}>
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
      </div>
      <Pagination meta={paginationMeta} onPageChange={onPageChange} />
    </>
  );
}
