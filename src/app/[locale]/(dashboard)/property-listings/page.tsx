"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Megaphone, Plus } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { ModerationDialog, type ModerationTarget } from "@/components/admin/ModerationDialog";
import { DataTablePage } from "@/components/layout/data-table-page";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  useManagedPropertyListings,
  useUpdateManagedPropertyListing,
  type ManagedListingStatus,
  type ManagedPropertyListing,
} from "@/lib/api/property-listings";
import { cn } from "@/lib/utils";
import { useDebounce } from "@/lib/hooks/use-debounce";
import { useWorkspaceRole } from "@/lib/hooks/use-workspace-role";
import { toast } from "@/lib/utils/toast";
import { ListingRow } from "./_components/ListingRow";

const LISTING_STATUSES: readonly string[] = ["PUBLISHED", "DRAFT", "ARCHIVED"];
const STATUS_TABS = ["", "PUBLISHED", "DRAFT", "ARCHIVED"] as const;

export default function PropertyListingsPage() {
  const searchParams = useSearchParams();
  const statusParam = searchParams.get("status");
  const initialStatus =
    statusParam && LISTING_STATUSES.includes(statusParam)
      ? (statusParam as ManagedListingStatus)
      : "";
  return (
    <PropertyListingsPageInner key={searchParams.toString()} initialStatus={initialStatus} />
  );
}

function PropertyListingsPageInner({
  initialStatus,
}: {
  initialStatus: ManagedListingStatus | "";
}) {
  const t = useTranslations("properties.propertyListings");
  const tProperties = useTranslations("properties.properties");
  const tm = useTranslations("moderation");
  // Admins look and take down; writing and publishing stay with the landlord.
  const admin = useWorkspaceRole() === "admin";
  const [target, setTarget] = useState<ModerationTarget | null>(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<ManagedListingStatus | "">(initialStatus);
  const debouncedSearch = useDebounce(search, 350);
  const params = useMemo(
    () => ({
      page,
      pageSize: 20,
      ...(debouncedSearch ? { q: debouncedSearch } : {}),
      ...(status ? { status } : {}),
    }),
    [debouncedSearch, page, status],
  );
  const listingsQuery = useManagedPropertyListings(params);
  const updateListing = useUpdateManagedPropertyListing();
  const result = listingsQuery.data?.data;
  const listings = result?.rows ?? [];
  const total = result?.count ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / (result?.pageSize ?? 20)));

  async function changeVisibility(listing: ManagedPropertyListing) {
    const nextStatus = listing.status === "PUBLISHED" ? "DRAFT" : "PUBLISHED";
    try {
      await updateListing.mutateAsync({ id: listing.id, data: { status: nextStatus } });
      toast.success(
        nextStatus === "PUBLISHED" ? t("page.publishedToast") : t("page.hiddenToast"),
      );
    } catch (error) {
      toast.apiError(error, t("page.visibilityFailed"));
    }
  }

  return (
    <>
      <DataTablePage
        title={admin ? tm("listing.adminTitle") : t("page.title")}
        description={admin ? tm("listing.adminDescription") : t("page.description")}
        icon={<Megaphone className="size-4" />}
        breadcrumbs={[
          { label: tProperties("list.title"), href: "/properties" },
          { label: admin ? tm("listing.adminTitle") : t("page.title") },
        ]}
        actions={
          admin ? undefined : (
            <Button asChild leftIcon={<Plus className="size-4" />}>
              <Link href="/property-listings/create">{t("page.createLink")}</Link>
            </Button>
          )
        }
        filters={
          <div className="flex w-full flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div
              role="group"
              aria-label={t("page.filterAria")}
              className="-mx-1 flex gap-1 overflow-x-auto px-1"
            >
              {STATUS_TABS.map((tab) => (
                <button
                  key={tab}
                  type="button"
                  aria-pressed={status === tab}
                  onClick={() => {
                    setStatus(tab);
                    setPage(1);
                  }}
                  className={cn(
                    "h-11 shrink-0 rounded-md px-4 text-sm font-medium transition-colors",
                    status === tab
                      ? "bg-brand-navy text-white"
                      : "text-slate-700 hover:bg-slate-100",
                  )}
                >
                  {tab ? t(`status.${tab}`) : t("page.allStatuses")}
                </button>
              ))}
            </div>
            <Input
              containerClassName="w-full lg:w-80"
              className="h-11 rounded-md"
              placeholder={t("page.searchPlaceholder")}
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
            />
          </div>
        }
        isLoading={listingsQuery.isLoading}
        isEmpty={!listingsQuery.isLoading && !listingsQuery.isError && listings.length === 0}
        emptyTitle={t("page.emptyTitle")}
        emptyDescription={t("page.emptyDescription")}
        pagination={
          totalPages > 1
            ? {
                page,
                pageSize: result?.pageSize ?? 20,
                total,
                totalPages,
                onPageChange: setPage,
              }
            : undefined
        }
      >
        {listingsQuery.isError ? (
          <div className="p-6 text-sm text-rose-700">{t("page.loadError")}</div>
        ) : (
          <div className="divide-y divide-slate-100">
            {listings.map((listing) => (
              <ListingRow
                key={listing.id}
                listing={listing}
                admin={admin}
                pending={updateListing.isPending && updateListing.variables?.id === listing.id}
                onVisibility={() => void changeVisibility(listing)}
                onModerate={() =>
                  setTarget({
                    kind: "listing",
                    id: listing.id,
                    name: listing.title,
                    blocked: Boolean(listing.removed_at),
                    reason: listing.removed_reason,
                  })
                }
              />
            ))}
          </div>
        )}
      </DataTablePage>
      {target ? <ModerationDialog target={target} onClose={() => setTarget(null)} /> : null}
    </>
  );
}
