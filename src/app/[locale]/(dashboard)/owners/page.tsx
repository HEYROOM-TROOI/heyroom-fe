"use client";

import { personName } from "@/lib/utils";
import { useState } from "react";
import { Building2, Lock, LockOpen, MessageCircle, Search } from "lucide-react";
import { useTranslations } from "next-intl";
import { PageHeader } from "@/components/layout/page-header";
import { DataTablePage } from "@/components/layout/data-table-page";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Pagination } from "@/components/ui/pagination";
import { Button } from "@/components/ui/button";
import { ModerationDialog, type ModerationTarget } from "@/components/admin/ModerationDialog";
import { AdminNewMessageDialog } from "@/components/messaging/AdminNewMessageDialog";
import { useGetOwnerDirectory } from "@/api/endpoints/owner-directory";
import type { OwnerDirectoryOwner } from "@/api/models";
import { useRouter } from "@/i18n/navigation";
import { workspaceHref } from "@/lib/auth/workspace-routes";
import { useDebounce } from "@/lib/hooks/use-debounce";
import { useFormat } from "@/lib/i18n/use-format";

const KNOWN_STATUSES = ["active", "inactive", "suspended"] as const;

export default function OwnersPage() {
  const t = useTranslations("dashboard");
  const tm = useTranslations("moderation");
  const router = useRouter();
  const fmt = useFormat();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const pageSize = 20;
  const [supporting, setSupporting] = useState<OwnerDirectoryOwner | null>(null);
  const [target, setTarget] = useState<ModerationTarget | null>(null);
  const debouncedSearch = useDebounce(search, 300);
  const query = useGetOwnerDirectory(
    { page, pageSize, ...(debouncedSearch.trim() ? { search: debouncedSearch.trim() } : {}) },
    { query: { staleTime: 30_000 } },
  );
  const result = query.data?.data;
  const owners = result?.rows ?? [];
  const total = result?.count ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  return (
    <div className="space-y-6">
      <PageHeader title={t("owners.title")} description={t("owners.description")} />
      <DataTablePage
        title={t("owners.tableTitle")}
        description={t("owners.tableDescription")}
        icon={<Building2 className="h-4 w-4" />}
        filters={
          <Input
            className="w-full sm:w-80"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
            placeholder={t("owners.searchPlaceholder")}
            leftElement={<Search className="h-4 w-4" />}
          />
        }
        isLoading={query.isLoading}
        isEmpty={!query.isLoading && !query.isError && owners.length === 0}
        emptyTitle={t("owners.emptyTitle")}
        emptyDescription={t("owners.emptyDescription")}
      >
        {query.isError ? (
          <div role="alert" className="p-6 text-sm text-rose-800">
            {t("owners.loadError")}
          </div>
        ) : owners.length ? (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("owners.colOwner")}</TableHead>
                <TableHead>{t("owners.colContact")}</TableHead>
                <TableHead>{t("owners.colAccountStatus")}</TableHead>
                <TableHead>{t("owners.colOwnerSince")}</TableHead>
                <TableHead>{t("owners.colProperties")}</TableHead>
                <TableHead>
                  <span className="sr-only">{t("owners.colActions")}</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {owners.map((row) => (
                <TableRow key={row.user_id}>
                  <TableCell>
                    <div className="font-medium text-slate-900">
                      {personName(row) || row.username || t("owners.noName")}
                    </div>
                    <div className="text-xs text-slate-500">{row.email}</div>
                  </TableCell>
                  <TableCell>{row.phone ?? t("owners.noPhone")}</TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        row.status === "active"
                          ? "success"
                          : row.status === "suspended"
                            ? "danger"
                            : "secondary"
                      }
                    >
                      {(KNOWN_STATUSES as readonly string[]).includes(row.status)
                        ? t(`owners.statuses.${row.status}`)
                        : row.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {row.owner_since ? fmt.dateTime(row.owner_since) : "—"}
                  </TableCell>
                  <TableCell>
                    {t("owners.propertyTotal", { count: row.property_count })}
                    {row.active_property_count !== row.property_count
                      ? ` · ${t("owners.propertyActive", { count: row.active_property_count })}`
                      : ""}
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        leftIcon={<MessageCircle />}
                        onClick={() => setSupporting(row)}
                      >
                        {t("owners.supportAction")}
                      </Button>
                      {row.status === "active" || row.status === "suspended" ? (
                        <Button
                          size="sm"
                          variant="outline"
                          leftIcon={row.status === "suspended" ? <LockOpen /> : <Lock />}
                          onClick={() =>
                            setTarget({
                              kind: "account",
                              id: row.user_id,
                              name: `${personName(row) || row.username || t("owners.noName")} · ${row.email}`,
                              blocked: row.status === "suspended",
                            })
                          }
                        >
                          {tm(
                            row.status === "suspended"
                              ? "account.restore.action"
                              : "account.block.action",
                          )}
                        </Button>
                      ) : null}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        ) : null}
      </DataTablePage>
      {totalPages > 1 ? (
        <Pagination meta={{ page, pageSize, total, totalPages }} onPageChange={setPage} />
      ) : null}
      {target ? <ModerationDialog target={target} onClose={() => setTarget(null)} /> : null}
      {supporting ? (
        <AdminNewMessageDialog
          open
          initialTarget={{
            id: supporting.user_id,
            email: supporting.email,
            first_name: supporting.first_name,
            last_name: supporting.last_name,
          }}
          onOpenChange={(open) => !open && setSupporting(null)}
          onOpened={(id) => router.push(workspaceHref("admin", `/messages?c=${id}`))}
        />
      ) : null}
    </div>
  );
}
