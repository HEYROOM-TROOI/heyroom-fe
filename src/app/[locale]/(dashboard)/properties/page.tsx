"use client";

import { useMemo, useState } from "react";
import { ChevronRight, Home, MapPin, Plus, Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { useGetProperties } from "@/api/endpoints/property";
import { Link } from "@/i18n/navigation";
import { DataTablePage } from "@/components/layout/data-table-page";
import { CardTable } from "@/components/ui/card-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useDebounce } from "@/lib/hooks/use-debounce";
import { useWorkspaceRole } from "@/lib/hooks/use-workspace-role";
import { useManagedPropertyListings } from "@/lib/api/property-listings";
import { useAuthStore } from "@/lib/stores";

type PropertyStatus = "ACTIVE" | "INACTIVE" | "ARCHIVED";
type ListingStatus = "DRAFT" | "PUBLISHED" | "ARCHIVED";

export default function PropertiesPage() {
  const t = useTranslations("properties.properties");
  // Admins only look: the API lets nobody but the landlord change their homes.
  const readOnly = useWorkspaceRole() === "admin";
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 350);
  const filters = useMemo(
    () => (debouncedSearch ? `name|code@=${debouncedSearch}` : undefined),
    [debouncedSearch],
  );
  const { data, isLoading, isError } = useGetProperties({
    page,
    pageSize: 20,
    filters,
    sortField: "created_at",
    sortOrder: "desc",
  });
  const properties = data?.data?.rows ?? [];
  const user = useAuthStore((state) => state.user);
  const role = user?.primaryRole ?? user?.role;
  const canManageListings = role === "owner" || role === "admin";
  const propertyIds = properties.map((property) => property.id).join(",");
  const listingsQuery = useManagedPropertyListings(
    { page: 1, pageSize: 100, ...(propertyIds ? { property_ids: propertyIds } : {}) },
    canManageListings && Boolean(propertyIds),
  );
  const listingStatusByProperty = useMemo(() => {
    const priority = { PUBLISHED: 3, DRAFT: 2, ARCHIVED: 1 } as const;
    const result = new Map<string, ListingStatus>();
    for (const listing of listingsQuery.data?.data?.rows ?? []) {
      const current = result.get(listing.property_id);
      if (!current || priority[listing.status] > priority[current]) {
        result.set(listing.property_id, listing.status);
      }
    }
    return result;
  }, [listingsQuery.data?.data?.rows]);
  const total = data?.data?.count ?? 0;
  const pageSize = data?.data?.pageSize ?? 20;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  return (
    <DataTablePage
      title={t("list.title")}
      description={t("list.description")}
      icon={<Home className="h-4 w-4" />}
      breadcrumbs={[{ label: t("list.title") }]}
      actions={
        <>
          <Link href="/properties/trash">
            <Button variant="outline" leftIcon={<Trash2 className="size-4" />}>
              {t("list.trashLink")}
            </Button>
          </Link>
          {readOnly ? null : (
            <Link href="/properties/create">
              <Button leftIcon={<Plus className="h-4 w-4" />}>{t("list.createLink")}</Button>
            </Link>
          )}
        </>
      }
      filters={
        <Input
          containerClassName="w-full sm:w-72"
          placeholder={t("common.searchPlaceholder")}
          value={search}
          onChange={(event) => {
            setSearch(event.target.value);
            setPage(1);
          }}
        />
      }
      isLoading={isLoading}
      isEmpty={!isLoading && !isError && properties.length === 0}
      emptyTitle={t("list.emptyTitle")}
      emptyDescription={t("list.emptyDescription")}
      pagination={
        totalPages > 1
          ? { page, pageSize, total, totalPages, onPageChange: setPage }
          : undefined
      }
    >
      {isError ? (
        <div className="text-destructive min-h-[24rem] p-6 text-sm">{t("list.loadError")}</div>
      ) : (
        <div className="overflow-x-auto md:min-h-[24rem]">
          <CardTable className="w-full min-w-[60rem] table-fixed text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs tracking-wide text-slate-500 uppercase">
              <tr>
                <th scope="col" className="w-[24%] px-6 py-3 font-semibold">
                  {t("list.columnProperty")}
                </th>
                <th scope="col" className="w-[28%] px-4 py-3 font-semibold">
                  {t("list.columnAddress")}
                </th>
                <th scope="col" className="w-[17%] px-4 py-3 font-semibold">
                  {t("list.columnType")}
                </th>
                <th scope="col" className="w-[13%] px-4 py-3 font-semibold">
                  {t("list.columnOperation")}
                </th>
                {canManageListings ? (
                  <th scope="col" className="w-[13%] px-4 py-3 font-semibold">
                    {t("list.columnPromotion")}
                  </th>
                ) : null}
                <th scope="col" className="w-[5%] px-4 py-3 text-right font-semibold">
                  <span className="sr-only">{t("list.srActions")}</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {properties.map((property) => {
                const listingStatus = listingStatusByProperty.get(property.id);

                return (
                  <tr key={property.id} className="group transition-colors hover:bg-[#fffaf4]">
                    <th scope="row" className="px-6 py-4 align-middle">
                      <Link
                        href={`/properties/${property.id}`}
                        className="block truncate font-semibold text-slate-950 underline-offset-4 group-hover:text-[#9a4b11] hover:underline"
                      >
                        {property.name}
                      </Link>
                    </th>
                    <td className="px-4 py-4 align-middle text-slate-600">
                      <span className="flex items-start gap-1.5">
                        <MapPin className="mt-0.5 size-3.5 shrink-0 text-slate-400" />
                        <span className="line-clamp-2">
                          {property.address_line}, {property.city}
                        </span>
                      </span>
                    </td>
                    <td className="px-4 py-4 align-middle">
                      <Badge variant="info">
                        {t(`labels.propertyType.${property.property_type}`)}
                      </Badge>
                    </td>
                    <td className="px-4 py-4 align-middle">
                      <Badge variant={property.status === "ACTIVE" ? "success" : "secondary"}>
                        {t(`labels.status.${property.status as PropertyStatus}`)}
                      </Badge>
                    </td>
                    {canManageListings ? (
                      <td className="px-4 py-4 align-middle">
                        <Badge
                          variant={
                            listingStatus === "PUBLISHED"
                              ? "success"
                              : listingStatus === "DRAFT"
                                ? "warning"
                                : "secondary"
                          }
                        >
                          {listingsQuery.isLoading
                            ? t("list.listingChecking")
                            : listingStatus === "PUBLISHED"
                              ? t("list.listingPublished")
                              : listingStatus === "DRAFT"
                                ? t("list.listingDraft")
                                : listingStatus === "ARCHIVED"
                                  ? t("list.listingArchived")
                                  : t("list.listingNone")}
                        </Badge>
                      </td>
                    ) : null}
                    <td className="px-4 py-4 text-right align-middle">
                      <Link
                        href={`/properties/${property.id}`}
                        aria-label={t("list.viewDetailsAria", { name: property.name })}
                        className="inline-flex size-9 items-center justify-center rounded-lg text-slate-400 transition hover:bg-white hover:text-[#b85e15] hover:shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70]"
                      >
                        <ChevronRight className="size-5" />
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </CardTable>
        </div>
      )}
    </DataTablePage>
  );
}
