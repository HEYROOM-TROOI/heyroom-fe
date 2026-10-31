"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import {
  useGetBuildingsInfinite,
  useGetApartmentsInfinite,
  useGetRoomsInfinite,
  useGetBedsInfinite,
} from "@/lib/hooks/use-location-infinite-queries";
import {
  SearchableSelect,
  type SearchableSelectOption,
} from "@/components/ui/searchable-select";
import { cn } from "@/lib/utils";
import type { LocationLevel, LocationCascadeValue, LocationCascadeFilterProps } from "./types";

export type { LocationLevel, LocationCascadeValue, LocationCascadeFilterProps } from "./types";

export const EMPTY_LOCATION_VALUE: LocationCascadeValue = {
  buildingId: "",
  apartmentId: "",
  roomId: "",
  bedId: "",
};

const ALL_LEVELS: LocationLevel[] = ["building", "apartment", "room", "bed"];

// Translation key paths — resolved with t() at render time so the labels
// follow the active locale (catalog: common.components.locationCascade.*).
const LABELS: Record<LocationLevel, string> = {
  building: "components.locationCascade.labels.building",
  apartment: "components.locationCascade.labels.apartment",
  room: "components.locationCascade.labels.room",
  bed: "components.locationCascade.labels.bed",
};

const ALL_PLACEHOLDER: Record<LocationLevel, string> = {
  building: "components.locationCascade.all.building",
  apartment: "components.locationCascade.all.apartment",
  room: "components.locationCascade.all.room",
  bed: "components.locationCascade.all.bed",
};

const SELECT_PLACEHOLDER: Record<LocationLevel, string> = {
  building: "components.locationCascade.select.building",
  apartment: "components.locationCascade.select.apartment",
  room: "components.locationCascade.select.room",
  bed: "components.locationCascade.select.bed",
};

const PARENT_HINT: Record<LocationLevel, string> = {
  building: "components.locationCascade.parentHint.building",
  apartment: "components.locationCascade.parentHint.apartment",
  room: "components.locationCascade.parentHint.room",
  bed: "components.locationCascade.parentHint.bed",
};

const SEARCH_PLACEHOLDER: Record<LocationLevel, string> = {
  building: "components.locationCascade.search.building",
  apartment: "components.locationCascade.search.apartment",
  room: "components.locationCascade.search.room",
  bed: "components.locationCascade.search.bed",
};

/**
 * Builds Sequelize-paginate filter string. Combines:
 *   - parent_id constraint (for child levels)
 *   - name|code search (for typed query)
 */
function buildFilters(parentClause: string | null, query: string): string | undefined {
  const parts: string[] = [];
  if (parentClause) parts.push(parentClause);
  if (query.trim()) parts.push(`name|code@=${query.trim()}`);
  return parts.length > 0 ? parts.join(",") : undefined;
}

interface LevelRow {
  id: string;
  name: string;
  code?: string | null;
}

function toOptions(
  rows: LevelRow[],
  topOption: SearchableSelectOption | null,
): SearchableSelectOption[] {
  const opts = rows.map<SearchableSelectOption>((r) => ({
    value: r.id,
    label: r.code ? `${r.name} (${r.code})` : r.name,
  }));
  return topOption ? [topOption, ...opts] : opts;
}

export function LocationCascadeFilter({
  value,
  onChange,
  levels = ALL_LEVELS,
  mode = "all",
  showLabels = false,
  required = false,
  pageSize = 10,
  className,
  selectClassName,
  disabled,
}: LocationCascadeFilterProps) {
  const t = useTranslations("common");
  const showBuilding = levels.includes("building");
  const showApartment = levels.includes("apartment");
  const showRoom = levels.includes("room");
  const showBed = levels.includes("bed");

  const [buildingQuery, setBuildingQuery] = React.useState("");
  const [apartmentQuery, setApartmentQuery] = React.useState("");
  const [roomQuery, setRoomQuery] = React.useState("");
  const [bedQuery, setBedQuery] = React.useState("");

  const buildingsQuery = useGetBuildingsInfinite(
    {
      pageSize,
      filters: buildFilters(null, buildingQuery),
      sortOrder: "desc",
      sortField: "created_at",
    },
    { enabled: showBuilding },
  );

  const apartmentsQuery = useGetApartmentsInfinite(
    {
      pageSize,
      filters: buildFilters(
        value.buildingId ? `building_id==${value.buildingId}` : null,
        apartmentQuery,
      ),
      sortOrder: "desc",
      sortField: "created_at",
    },
    { enabled: showApartment && !!value.buildingId },
  );

  const roomsQuery = useGetRoomsInfinite(
    {
      pageSize,
      filters: buildFilters(
        value.apartmentId ? `apartment_id==${value.apartmentId}` : null,
        roomQuery,
      ),
      sortOrder: "desc",
      sortField: "created_at",
    },
    { enabled: showRoom && !!value.apartmentId },
  );

  const bedsQuery = useGetBedsInfinite(
    {
      pageSize,
      filters: buildFilters(value.roomId ? `room_id==${value.roomId}` : null, bedQuery),
      sortOrder: "desc",
      sortField: "created_at",
    },
    { enabled: showBed && !!value.roomId },
  );

  const placeholder = (level: LocationLevel, parentReady: boolean) => {
    if (mode === "all") return t(ALL_PLACEHOLDER[level]);
    return parentReady ? t(SELECT_PLACEHOLDER[level]) : t(PARENT_HINT[level]);
  };

  const buildingRows = React.useMemo(
    () => (buildingsQuery.data?.pages.flatMap((p) => p.data?.rows ?? []) ?? []) as LevelRow[],
    [buildingsQuery.data],
  );
  const apartmentRows = React.useMemo(
    () => (apartmentsQuery.data?.pages.flatMap((p) => p.data?.rows ?? []) ?? []) as LevelRow[],
    [apartmentsQuery.data],
  );
  const roomRows = React.useMemo(
    () => (roomsQuery.data?.pages.flatMap((p) => p.data?.rows ?? []) ?? []) as LevelRow[],
    [roomsQuery.data],
  );
  const bedRows = React.useMemo(
    () => (bedsQuery.data?.pages.flatMap((p) => p.data?.rows ?? []) ?? []) as LevelRow[],
    [bedsQuery.data],
  );

  const buildingOptions = React.useMemo(
    () =>
      toOptions(
        buildingRows,
        mode === "all" ? { value: "", label: t(ALL_PLACEHOLDER.building) } : null,
      ),
    [buildingRows, mode, t],
  );

  const apartmentOptions = React.useMemo(
    () =>
      toOptions(
        apartmentRows,
        mode === "all"
          ? {
              value: "",
              label: value.buildingId
                ? t(ALL_PLACEHOLDER.apartment)
                : t(PARENT_HINT.apartment),
            }
          : null,
      ),
    [apartmentRows, value.buildingId, mode, t],
  );

  const roomOptions = React.useMemo(
    () =>
      toOptions(
        roomRows,
        mode === "all"
          ? {
              value: "",
              label: value.apartmentId ? t(ALL_PLACEHOLDER.room) : t(PARENT_HINT.room),
            }
          : null,
      ),
    [roomRows, value.apartmentId, mode, t],
  );

  const bedOptions = React.useMemo(
    () =>
      toOptions(
        bedRows,
        mode === "all"
          ? {
              value: "",
              label: value.roomId ? t(ALL_PLACEHOLDER.bed) : t(PARENT_HINT.bed),
            }
          : null,
      ),
    [bedRows, value.roomId, mode, t],
  );

  const update = (patch: Partial<LocationCascadeValue>) => {
    onChange({ ...value, ...patch });
  };

  const handleBuilding = (id: string) =>
    update({ buildingId: id, apartmentId: "", roomId: "", bedId: "" });
  const handleApartment = (id: string) => update({ apartmentId: id, roomId: "", bedId: "" });
  const handleRoom = (id: string) => update({ roomId: id, bedId: "" });
  const handleBed = (id: string) => update({ bedId: id });

  return (
    <div className={cn("flex flex-wrap items-end gap-3", className)}>
      {showBuilding && (
        <SearchableSelect
          label={showLabels ? t(LABELS.building) : undefined}
          required={required && mode === "select"}
          options={buildingOptions}
          value={value.buildingId}
          onValueChange={handleBuilding}
          onSearchChange={setBuildingQuery}
          isLoading={buildingsQuery.isLoading}
          isLoadingMore={buildingsQuery.isFetchingNextPage}
          onLoadMore={() => buildingsQuery.fetchNextPage()}
          placeholder={placeholder("building", true)}
          searchPlaceholder={t(SEARCH_PLACEHOLDER.building)}
          disabled={disabled}
          clearable={mode === "all"}
          className={cn("w-48", selectClassName)}
        />
      )}

      {showApartment && (
        <SearchableSelect
          label={showLabels ? t(LABELS.apartment) : undefined}
          required={required && mode === "select"}
          options={apartmentOptions}
          value={value.apartmentId}
          onValueChange={handleApartment}
          onSearchChange={setApartmentQuery}
          isLoading={apartmentsQuery.isLoading}
          isLoadingMore={apartmentsQuery.isFetchingNextPage}
          onLoadMore={() => apartmentsQuery.fetchNextPage()}
          placeholder={placeholder("apartment", !!value.buildingId)}
          searchPlaceholder={t(SEARCH_PLACEHOLDER.apartment)}
          disabled={disabled || !value.buildingId}
          clearable={mode === "all"}
          className={cn("w-48", selectClassName)}
        />
      )}

      {showRoom && (
        <SearchableSelect
          label={showLabels ? t(LABELS.room) : undefined}
          required={required && mode === "select"}
          options={roomOptions}
          value={value.roomId}
          onValueChange={handleRoom}
          onSearchChange={setRoomQuery}
          isLoading={roomsQuery.isLoading}
          isLoadingMore={roomsQuery.isFetchingNextPage}
          onLoadMore={() => roomsQuery.fetchNextPage()}
          placeholder={placeholder("room", !!value.apartmentId)}
          searchPlaceholder={t(SEARCH_PLACEHOLDER.room)}
          disabled={disabled || !value.apartmentId}
          clearable={mode === "all"}
          className={cn("w-48", selectClassName)}
        />
      )}

      {showBed && (
        <SearchableSelect
          label={showLabels ? t(LABELS.bed) : undefined}
          required={required && mode === "select"}
          options={bedOptions}
          value={value.bedId}
          onValueChange={handleBed}
          onSearchChange={setBedQuery}
          isLoading={bedsQuery.isLoading}
          isLoadingMore={bedsQuery.isFetchingNextPage}
          onLoadMore={() => bedsQuery.fetchNextPage()}
          placeholder={placeholder("bed", !!value.roomId)}
          searchPlaceholder={t(SEARCH_PLACEHOLDER.bed)}
          disabled={disabled || !value.roomId}
          clearable={mode === "all"}
          className={cn("w-48", selectClassName)}
        />
      )}
    </div>
  );
}
