"use client";

import { useState } from "react";
import { Lock, LockOpen, Search } from "lucide-react";
import { useTranslations } from "next-intl";
import { ModerationDialog, type ModerationTarget } from "@/components/admin/ModerationDialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Pagination } from "@/components/ui/pagination";
import { Select } from "@/components/ui/select";
import { useAdminUsers, type AccountStatus } from "@/lib/api/moderation";
import { useDebounce } from "@/lib/hooks";
import { useFormat } from "@/lib/i18n/use-format";
import { useAuthStore } from "@/lib/stores";
import { personName } from "@/lib/utils";

const PAGE_SIZE = 20;
const STATUSES: AccountStatus[] = ["active", "suspended", "pending_verification", "inactive"];
const ROLES = ["admin", "staff", "owner", "tenant"];

/** Admin: every account on the platform, found by name, email or phone, with lock/unlock. */
export function AllUsersPanel() {
  const t = useTranslations("moderation");
  const fmt = useFormat();
  const me = useAuthStore((state) => state.user?.id);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<AccountStatus | "">("");
  const [page, setPage] = useState(1);
  const [target, setTarget] = useState<ModerationTarget | null>(null);
  const debounced = useDebounce(search).trim();
  const query = useAdminUsers({
    page,
    pageSize: PAGE_SIZE,
    ...(debounced ? { search: debounced } : {}),
    ...(status ? { status } : {}),
  });
  const rows = query.data?.data?.rows ?? [];
  const total = query.data?.data?.count ?? 0;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 sm:flex-row">
        <Input
          containerClassName="w-full sm:w-80"
          aria-label={t("users.search")}
          placeholder={t("users.search")}
          value={search}
          onChange={(event) => {
            setSearch(event.target.value);
            setPage(1);
          }}
          leftElement={<Search className="size-4" />}
        />
        <Select
          className="w-full sm:w-52"
          aria-label={t("users.allStatuses")}
          options={[
            { value: "", label: t("users.allStatuses") },
            ...STATUSES.map((value) => ({ value, label: t(`statuses.${value}`) })),
          ]}
          value={status}
          onChange={(event) => {
            setStatus(event.target.value as AccountStatus | "");
            setPage(1);
          }}
        />
      </div>
      <div className="rounded-2xl border border-slate-200 bg-white">
        {query.isLoading ? (
          <div className="h-40 animate-pulse rounded-2xl bg-slate-100" />
        ) : query.isError ? (
          <p role="alert" className="p-6 text-sm text-rose-800">
            {t("users.loadError")}
          </p>
        ) : rows.length === 0 ? (
          <p className="px-6 py-12 text-center text-sm text-slate-500">{t("users.empty")}</p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {rows.map((user) => {
              const name = personName(user) || user.username || user.email;
              const locked = user.status === "suspended";
              const roles = user.roles.filter((role) => ROLES.includes(role));
              const canLock =
                user.status === "active" && user.id !== me && !user.roles.includes("admin");
              return (
                <li
                  key={user.id}
                  className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:px-5"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold break-words text-slate-900">{name}</span>
                      <Badge
                        variant={
                          locked
                            ? "danger"
                            : user.status === "active"
                              ? "success"
                              : "secondary"
                        }
                      >
                        {t(`statuses.${user.status}`)}
                      </Badge>
                      {roles.map((role) => (
                        <Badge key={role} variant="info">
                          {t(`roles.${role}`)}
                        </Badge>
                      ))}
                    </div>
                    <p className="mt-1 text-sm break-all text-slate-500">
                      {[user.email, user.phone].filter(Boolean).join(" · ")}
                    </p>
                    {locked && user.suspended_reason ? (
                      <p className="mt-1 text-sm break-words text-slate-600">
                        {t("users.lockedSince", {
                          time: user.suspended_at ? fmt.dateTime(user.suspended_at) : "—",
                          reason: user.suspended_reason,
                        })}
                      </p>
                    ) : null}
                  </div>
                  {locked || canLock ? (
                    <Button
                      variant="outline"
                      leftIcon={
                        locked ? <LockOpen className="size-4" /> : <Lock className="size-4" />
                      }
                      onClick={() =>
                        setTarget({
                          kind: "account",
                          id: user.id,
                          name: `${name} · ${user.email}`,
                          blocked: locked,
                          reason: user.suspended_reason,
                        })
                      }
                    >
                      {t(locked ? "account.restore.action" : "account.block.action")}
                    </Button>
                  ) : null}
                </li>
              );
            })}
          </ul>
        )}
        {total > PAGE_SIZE ? (
          <Pagination
            meta={{
              page,
              pageSize: PAGE_SIZE,
              total,
              totalPages: Math.ceil(total / PAGE_SIZE),
            }}
            onPageChange={setPage}
            className="border-t border-slate-100"
          />
        ) : null}
      </div>
      {target ? <ModerationDialog target={target} onClose={() => setTarget(null)} /> : null}
    </div>
  );
}
