"use client";

import { useMemo, useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { usePathname, useRouter } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { useRealtime } from "@/lib/realtime/use-realtime";
import { useGetProperties } from "@/api/endpoints/property";
import { Select } from "@/components/ui/select";
import {
  useInbox,
  type ConversationDetail,
  type InboxQuery,
  type SupportCategory,
} from "@/lib/api/messaging";
import { ConversationView } from "./ConversationView";
import { InboxList } from "./InboxList";

export type MessagesRole = "admin" | "owner" | "staff" | "tenant" | "user";

type Tab = { key: string; query: InboxQuery };

const SUPPORT_CATEGORIES: SupportCategory[] = [
  "BUG",
  "LISTING_REPORT",
  "MESSAGE_REPORT",
  "IOT_DEVICE",
  "BILLING",
  "ACCOUNT",
  "OTHER",
];

function tabsFor(role: MessagesRole): Tab[] {
  if (role === "admin") {
    return [
      { key: "NEW", query: { kind: "SUPPORT", status: "NEW" } },
      { key: "IN_PROGRESS", query: { kind: "SUPPORT", status: "IN_PROGRESS" } },
      { key: "mine", query: { kind: "SUPPORT", assigned: "me" } },
      { key: "unassigned", query: { kind: "SUPPORT", assigned: "none" } },
      {
        key: "RESOLVED",
        query: { kind: "SUPPORT", status: "RESOLVED", include_closed: true },
      },
    ];
  }
  if (role === "owner" || role === "staff") {
    return [
      { key: "ALL", query: {} },
      { key: "INQUIRY", query: { kind: "INQUIRY" } },
      { key: "TENANT_DIRECT", query: { kind: "TENANT_DIRECT" } },
      { key: "PROPERTY_GROUP", query: { kind: "PROPERTY_GROUP" } },
    ];
  }
  return [];
}

/** Inbox (left) + conversation (right); one column on mobile, `?c=<id>` opens a conversation. */
export function MessagesScreen({
  role,
  headerActions,
  belowHeader,
}: {
  role: MessagesRole;
  headerActions?: (conversation: ConversationDetail) => ReactNode;
  belowHeader?: (conversation: ConversationDetail) => ReactNode;
}) {
  const t = useTranslations("messaging");
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const selectedId = params.get("c");
  const tabs = useMemo(() => tabsFor(role), [role]);
  const [tab, setTab] = useState(tabs[0]?.key ?? "");
  const [showClosed, setShowClosed] = useState(false);
  const [propertyId, setPropertyId] = useState("");
  const [category, setCategory] = useState("");
  const { connected } = useRealtime();
  const managesProperties = role === "owner" || role === "staff";
  const properties = useGetProperties(
    { page: 1, pageSize: 100 },
    { query: { enabled: managesProperties, staleTime: 60_000 } },
  );
  const propertyRows = properties.data?.data?.rows ?? [];
  // Owner/staff/admin handle conversations here; tenants and /account/messages read their own (INBOX_PLACEMENT).
  const scope = role === "tenant" || role === "user" ? "personal" : "business";
  const query: InboxQuery = {
    scope,
    ...(tabs.find((x) => x.key === tab)?.query ?? {}),
    ...(showClosed ? { include_closed: true } : {}),
    ...(managesProperties && propertyId ? { property_id: propertyId } : {}),
    ...(role === "admin" && category ? { support_category: category as SupportCategory } : {}),
  };
  const inbox = useInbox(query);
  const items = inbox.data?.pages.flatMap((page) => page.data?.items ?? []) ?? [];

  const select = (id: string | null) => router.replace(id ? `${pathname}?c=${id}` : pathname);
  const tabLabel = (key: string) =>
    key === "mine" || key === "unassigned"
      ? t(`queue.${key}`)
      : role === "admin"
        ? t(`status.${key}`)
        : t(`kinds.${key}`);

  return (
    <div className="flex flex-col gap-3">
      {!connected ? (
        <p
          role="status"
          className="border border-amber-300 bg-amber-50 px-4 py-2 text-xs text-amber-900"
        >
          {t("realtime.offline")}
        </p>
      ) : null}
      <div className="flex h-[calc(100dvh-14rem)] min-h-[28rem] overflow-hidden rounded-2xl border border-[#e8e2d8] bg-white">
        <aside
          className={cn(
            "flex w-full flex-col border-r border-[#e8e2d8] xl:w-96 xl:shrink-0",
            selectedId ? "hidden xl:flex" : "flex",
          )}
        >
          {tabs.length ? (
            <div
              className="flex shrink-0 flex-wrap gap-2 border-b border-[#e8e2d8] p-3"
              role="tablist"
            >
              {tabs.map((x) => (
                <button
                  key={x.key}
                  type="button"
                  role="tab"
                  aria-selected={tab === x.key}
                  onClick={() => setTab(x.key)}
                  className={cn(
                    "rounded-full px-3 py-1 text-xs font-medium",
                    tab === x.key
                      ? "bg-[#123b70] text-white"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200",
                  )}
                >
                  {tabLabel(x.key)}
                </button>
              ))}
            </div>
          ) : null}
          {managesProperties && propertyRows.length > 1 ? (
            <div className="shrink-0 border-b border-[#e8e2d8] p-3">
              <Select
                options={[
                  { value: "", label: t("inbox.allProperties") },
                  ...propertyRows.map((property) => ({
                    value: property.id,
                    label: property.name,
                  })),
                ]}
                value={propertyId}
                onValueChange={setPropertyId}
              />
            </div>
          ) : null}
          {role === "admin" ? (
            <div className="shrink-0 border-b border-[#e8e2d8] p-3">
              <Select
                options={[
                  { value: "", label: t("inbox.allCategories") },
                  ...SUPPORT_CATEGORIES.map((key) => ({
                    value: key,
                    label: t(`categories.${key}`),
                  })),
                ]}
                value={category}
                onValueChange={setCategory}
              />
            </div>
          ) : null}
          <div className="min-h-0 flex-1 overflow-y-auto">
            <InboxList
              items={items}
              selectedId={selectedId}
              onSelect={select}
              loading={inbox.isLoading}
              hasMore={!!inbox.hasNextPage}
              onLoadMore={() => void inbox.fetchNextPage()}
            />
          </div>
          {role !== "admin" ? (
            <button
              type="button"
              onClick={() => setShowClosed((v) => !v)}
              className="shrink-0 border-t border-[#e8e2d8] px-4 py-2.5 text-left text-xs font-semibold text-[#123b70] hover:bg-slate-50"
            >
              {showClosed ? t("inbox.hideClosed") : t("inbox.showClosed")}
            </button>
          ) : null}
        </aside>
        <div className={cn("min-w-0 flex-1", selectedId ? "flex" : "hidden xl:flex")}>
          {selectedId ? (
            <ConversationView
              key={selectedId}
              conversationId={selectedId}
              onBack={() => select(null)}
              headerActions={headerActions}
              belowHeader={belowHeader}
            />
          ) : (
            <div className="m-auto max-w-sm p-6 text-center">
              <p className="font-semibold text-slate-800">{t("inbox.selectTitle")}</p>
              <p className="mt-1 text-sm text-slate-500">{t("inbox.selectText")}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
