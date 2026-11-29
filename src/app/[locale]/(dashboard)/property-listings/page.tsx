"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Edit3, ExternalLink, EyeOff, MapPin, Megaphone, Plus } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { DataTablePage } from "@/components/layout/data-table-page";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  useManagedPropertyListings,
  useUpdateManagedPropertyListing,
  type ManagedListingStatus,
  type ManagedPropertyListing,
} from "@/lib/api/property-listings";
import { useDebounce } from "@/lib/hooks/use-debounce";
import { toast } from "@/lib/utils/toast";
import { ListingFormDialog } from "./_components/ListingFormDialog";

const LISTING_STATUSES: readonly string[] = ["DRAFT", "PUBLISHED", "ARCHIVED"];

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
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<ManagedListingStatus | "">(initialStatus);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<ManagedPropertyListing | null>(null);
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

  function openEditor(listing: ManagedPropertyListing) {
    setEditing(listing);
    setDialogOpen(true);
  }

  async function changeVisibility(listing: ManagedPropertyListing) {
    const nextStatus = listing.status === "PUBLISHED" ? "DRAFT" : "PUBLISHED";
    try {
      await updateListing.mutateAsync({ id: listing.id, data: { status: nextStatus } });
      toast.success(
        nextStatus === "PUBLISHED" ? t("page.publishedToast") : t("page.hiddenToast"),
      );
    } catch (error) {
      toast.apiError(error, "Không thể thay đổi trạng thái quảng bá.");
    }
  }

  return (
    <>
      <DataTablePage
        title={t("page.title")}
        description={t("page.description")}
        icon={<Megaphone className="size-4" />}
        breadcrumbs={[
          { label: tProperties("list.title"), href: "/properties" },
          { label: t("page.title") },
        ]}
        actions={
          <Button asChild leftIcon={<Plus className="size-4" />}>
            <Link href="/property-listings/create">{t("page.createLink")}</Link>
          </Button>
        }
        filters={
          <div className="flex w-full flex-col gap-3 sm:flex-row">
            <Input
              containerClassName="w-full sm:w-80"
              placeholder={t("page.searchPlaceholder")}
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
            />
            <select
              value={status}
              onChange={(event) => {
                setStatus(event.target.value as ManagedListingStatus | "");
                setPage(1);
              }}
              className="h-11 rounded-lg border border-slate-300 bg-white px-3 text-sm"
              aria-label={t("page.filterAria")}
            >
              <option value="">{t("page.allStatuses")}</option>
              <option value="DRAFT">{t("status.DRAFT")}</option>
              <option value="PUBLISHED">{t("status.PUBLISHED")}</option>
              <option value="ARCHIVED">{t("status.ARCHIVED")}</option>
            </select>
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
            {listings.map((listing) => {
              const readyForMap = listing.latitude != null && listing.longitude != null;
              return (
                <article
                  key={listing.id}
                  className="flex flex-col gap-4 px-5 py-5 sm:px-6 lg:flex-row lg:items-center"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="truncate font-semibold text-slate-950">
                        {listing.title}
                      </h2>
                      <Badge
                        variant={
                          listing.status === "PUBLISHED"
                            ? "success"
                            : listing.status === "DRAFT"
                              ? "warning"
                              : "secondary"
                        }
                      >
                        {t(`status.${listing.status}`)}
                      </Badge>
                      <Badge variant={readyForMap ? "info" : "warning"}>
                        {readyForMap ? t("page.mapReady") : t("page.mapMissing")}
                      </Badge>
                    </div>
                    <p className="mt-1 text-sm font-medium text-slate-700">
                      {listing.property_name}
                    </p>
                    <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-500">
                      <MapPin className="size-3.5 shrink-0" />
                      {listing.address || t("page.noAddress")}
                    </p>
                    <p className="mt-2 text-xs text-slate-500">
                      {t("page.vacancySummary", {
                        vacant: listing.vacant_room_count,
                        visible: listing.public_room_count,
                      })}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {listing.status === "PUBLISHED" && (
                      <Button
                        variant="outline"
                        asChild
                        leftIcon={<ExternalLink className="size-4" />}
                      >
                        <Link
                          href={`/find-room/listing/${encodeURIComponent(listing.slug)}`}
                          target="_blank"
                        >
                          {t("page.viewPublicPage")}
                        </Link>
                      </Button>
                    )}
                    <Button
                      variant="outline"
                      leftIcon={<Edit3 className="size-4" />}
                      onClick={() => openEditor(listing)}
                    >
                      {t("page.edit")}
                    </Button>
                    {listing.status !== "ARCHIVED" && (
                      <Button
                        variant="outline"
                        loading={updateListing.isPending}
                        leftIcon={
                          listing.status === "PUBLISHED" ? (
                            <EyeOff className="size-4" />
                          ) : (
                            <Megaphone className="size-4" />
                          )
                        }
                        onClick={() => void changeVisibility(listing)}
                      >
                        {listing.status === "PUBLISHED" ? t("page.hide") : t("page.publish")}
                      </Button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </DataTablePage>
      {dialogOpen && editing && (
        <ListingFormDialog open listing={editing} onOpenChange={setDialogOpen} />
      )}
    </>
  );
}
