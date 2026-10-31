"use client";

import { useMemo, useState } from "react";
import {
  Building2,
  Home,
  DoorOpen,
  BedDouble,
  Search,
  ChevronDown,
  Loader2,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Badge } from "@/components/ui/badge";
import {
  useGetBuildingsInfinite,
  useGetApartmentsInfinite,
  useGetRoomsInfinite,
  useGetBedsInfinite,
} from "@/lib/hooks/use-location-infinite-queries";
import { cn } from "@/lib/utils";
import type { MultiBedSelectorProps, LevelItem, AptRow, RoomRow, BedRow } from "./types";

// ─── Reusable multi-select dropdown for one level ─────────────────────────────
function LevelDropdown({
  icon,
  label,
  placeholder,
  items,
  selectedIds,
  onToggle,
  disabled,
  emptyMessage,
  isLoadingMore,
  onLoadMore,
}: {
  icon: React.ReactNode;
  label: string;
  placeholder: string;
  items: LevelItem[];
  selectedIds: string[];
  onToggle: (id: string) => void;
  disabled?: boolean;
  emptyMessage: string;
  isLoadingMore?: boolean;
  onLoadMore?: () => void;
}) {
  const t = useTranslations("common");
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");

  const filtered = useMemo(
    () =>
      items.filter(
        (i) =>
          !search ||
          i.name.toLowerCase().includes(search.toLowerCase()) ||
          (i.code?.toLowerCase() ?? "").includes(search.toLowerCase()),
      ),
    [items, search],
  );

  const selectedNames = useMemo(
    () => items.filter((i) => selectedIds.includes(i.id)).map((i) => i.name),
    [items, selectedIds],
  );

  return (
    <div className="flex flex-col gap-1">
      <span className="text-muted-foreground flex items-center gap-1.5 text-xs font-medium">
        {icon}
        {label}
      </span>

      <Popover
        open={open}
        onOpenChange={(v) => {
          setOpen(v);
          if (!v) setSearch("");
        }}
      >
        <PopoverTrigger asChild disabled={disabled}>
          <button
            type="button"
            role="combobox"
            aria-expanded={open}
            aria-controls="level-dropdown-list"
            aria-haspopup="listbox"
            disabled={disabled}
            className={cn(
              "border-input bg-background flex h-9 min-w-[160px] items-center justify-between gap-2 rounded-md border px-3 text-sm shadow-xs transition-[color,box-shadow] outline-none",
              "focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]",
              "disabled:cursor-not-allowed disabled:opacity-40",
              open && "border-ring ring-ring/50 ring-[3px]",
            )}
          >
            {selectedIds.length === 0 ? (
              <span className="text-muted-foreground text-xs">{placeholder}</span>
            ) : (
              <span className="text-foreground flex items-center gap-1.5 text-xs font-medium">
                <Badge variant="info" className="h-5 px-1.5 text-[10px]">
                  {selectedIds.length}
                </Badge>
                <span className="max-w-[100px] truncate">
                  {selectedNames[0]}
                  {selectedNames.length > 1 ? `, +${selectedNames.length - 1}` : ""}
                </span>
              </span>
            )}
            <ChevronDown
              className={cn(
                "text-muted-foreground ml-auto h-3.5 w-3.5 shrink-0 transition-transform",
                open && "rotate-180",
              )}
            />
          </button>
        </PopoverTrigger>

        <PopoverContent align="start" className="w-52 p-0">
          {/* Search */}
          <div className="relative border-b p-2">
            <Search className="text-muted-foreground absolute top-1/2 left-4 h-3.5 w-3.5 -translate-y-1/2" />
            <input
              autoFocus
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t("components.multiBedSelector.searchPlaceholder")}
              className="bg-muted/50 placeholder:text-muted-foreground h-7 w-full rounded-sm pr-2 pl-7 text-xs outline-none"
            />
          </div>

          {/* List */}
          <div
            className="max-h-56 overflow-y-auto py-1"
            onScroll={(e) => {
              if (!onLoadMore || isLoadingMore) return;
              const el = e.currentTarget;
              const threshold = 50;
              if (el.scrollHeight - el.scrollTop - el.clientHeight < threshold) {
                onLoadMore();
              }
            }}
          >
            {items.length === 0 ? (
              <p className="text-muted-foreground px-3 py-4 text-center text-xs">
                {emptyMessage}
              </p>
            ) : filtered.length === 0 ? (
              <p className="text-muted-foreground px-3 py-4 text-center text-xs">
                {t("components.multiBedSelector.noMatch")}
              </p>
            ) : (
              filtered.map((item) => {
                const selected = selectedIds.includes(item.id);
                return (
                  <label
                    key={item.id}
                    className={cn(
                      "flex cursor-pointer items-center gap-2.5 px-3 py-2 text-xs transition-colors",
                      selected
                        ? "bg-[var(--primary-light)] text-[var(--primary)]"
                        : "hover:bg-accent text-foreground",
                    )}
                  >
                    <input
                      type="checkbox"
                      checked={selected}
                      onChange={() => onToggle(item.id)}
                      className="h-3.5 w-3.5 shrink-0 accent-[var(--primary)]"
                    />
                    <span className="flex-1 truncate">
                      <span className="font-medium">{item.name}</span>
                      {item.code && (
                        <span className="ml-1 font-normal opacity-50">({item.code})</span>
                      )}
                    </span>
                  </label>
                );
              })
            )}
            {isLoadingMore && (
              <div className="flex items-center justify-center py-2">
                <Loader2 className="text-muted-foreground h-4 w-4 animate-spin" />
              </div>
            )}
          </div>

          {/* Footer count */}
          {selectedIds.length > 0 && (
            <div className="text-muted-foreground border-t px-3 py-1.5 text-[11px]">
              {t("components.multiBedSelector.selectedCount", {
                count: selectedIds.length,
              })}
            </div>
          )}
        </PopoverContent>
      </Popover>
    </div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────
export function MultiBedSelector({
  value,
  onChange,
  className,
  disabled,
}: MultiBedSelectorProps) {
  const t = useTranslations("common");
  const [selBuildingIds, setSelBuildingIds] = useState<string[]>([]);
  const [selApartmentIds, setSelApartmentIds] = useState<string[]>([]);
  const [selRoomIds, setSelRoomIds] = useState<string[]>([]);

  const bldQuery = useGetBuildingsInfinite({
    pageSize: 50,
    sortOrder: "desc",
    sortField: "created_at",
  });
  const aptFilters =
    selBuildingIds.length > 0
      ? selBuildingIds.map((id) => `building_id==${id}`).join(",")
      : undefined;
  const aptQuery = useGetApartmentsInfinite(
    {
      pageSize: 50,
      filters: aptFilters,
      sortOrder: "desc",
      sortField: "created_at",
    },
    { enabled: selBuildingIds.length > 0 },
  );

  const roomFilters =
    selApartmentIds.length > 0
      ? selApartmentIds.map((id) => `apartment_id==${id}`).join(",")
      : undefined;
  const roomQuery = useGetRoomsInfinite(
    {
      pageSize: 50,
      filters: roomFilters,
      sortOrder: "desc",
      sortField: "created_at",
    },
    { enabled: selApartmentIds.length > 0 },
  );

  const bedFilters =
    selRoomIds.length > 0 ? selRoomIds.map((id) => `room_id==${id}`).join(",") : undefined;
  const bedQuery = useGetBedsInfinite(
    {
      pageSize: 50,
      filters: bedFilters,
      sortOrder: "desc",
      sortField: "created_at",
    },
    { enabled: selRoomIds.length > 0 },
  );

  const allBuildings = useMemo(
    () => (bldQuery.data?.pages.flatMap((p) => p.data?.rows ?? []) ?? []) as LevelItem[],
    [bldQuery.data],
  );
  const allApartments = useMemo(
    () =>
      (aptQuery.data?.pages.flatMap((p) => p.data?.rows ?? []) ?? []) as unknown as AptRow[],
    [aptQuery.data],
  );
  const allRooms = useMemo(
    () =>
      (roomQuery.data?.pages.flatMap((p) => p.data?.rows ?? []) ?? []) as unknown as RoomRow[],
    [roomQuery.data],
  );
  const allBeds = useMemo(
    () =>
      (bedQuery.data?.pages.flatMap((p) => p.data?.rows ?? []) ?? []) as unknown as BedRow[],
    [bedQuery.data],
  );

  const filteredApartments = allApartments;
  const filteredRooms = allRooms;
  const filteredBeds = allBeds;

  const toggleBuilding = (id: string) => {
    if (selBuildingIds.includes(id)) {
      const aptsToRemove = allApartments.filter((a) => a.building_id === id).map((a) => a.id);
      const roomsToRemove = allRooms
        .filter((r) => aptsToRemove.includes(r.apartment_id))
        .map((r) => r.id);
      const bedsToRemove = new Set(
        allBeds.filter((b) => roomsToRemove.includes(b.room_id)).map((b) => b.id),
      );
      setSelBuildingIds((p) => p.filter((x) => x !== id));
      setSelApartmentIds((p) => p.filter((x) => !aptsToRemove.includes(x)));
      setSelRoomIds((p) => p.filter((x) => !roomsToRemove.includes(x)));
      onChange(value.filter((b) => !bedsToRemove.has(b)));
    } else {
      setSelBuildingIds((p) => [...p, id]);
    }
  };

  const toggleApartment = (id: string) => {
    if (selApartmentIds.includes(id)) {
      const roomsToRemove = allRooms.filter((r) => r.apartment_id === id).map((r) => r.id);
      const bedsToRemove = new Set(
        allBeds.filter((b) => roomsToRemove.includes(b.room_id)).map((b) => b.id),
      );
      setSelApartmentIds((p) => p.filter((x) => x !== id));
      setSelRoomIds((p) => p.filter((x) => !roomsToRemove.includes(x)));
      onChange(value.filter((b) => !bedsToRemove.has(b)));
    } else {
      setSelApartmentIds((p) => [...p, id]);
    }
  };

  const toggleRoom = (id: string) => {
    if (selRoomIds.includes(id)) {
      const bedsToRemove = new Set(allBeds.filter((b) => b.room_id === id).map((b) => b.id));
      setSelRoomIds((p) => p.filter((x) => x !== id));
      onChange(value.filter((b) => !bedsToRemove.has(b)));
    } else {
      setSelRoomIds((p) => [...p, id]);
    }
  };

  const toggleBed = (id: string) => {
    onChange(value.includes(id) ? value.filter((v) => v !== id) : [...value, id]);
  };

  return (
    <div className={cn("space-y-3", className)}>
      <div className="flex flex-wrap items-end gap-3">
        <LevelDropdown
          icon={<Building2 className="h-3.5 w-3.5" />}
          label={t("components.multiBedSelector.labels.building")}
          placeholder={t("components.multiBedSelector.placeholders.building")}
          items={allBuildings}
          selectedIds={selBuildingIds}
          onToggle={toggleBuilding}
          disabled={disabled}
          emptyMessage={t("components.multiBedSelector.empty.loading")}
          isLoadingMore={bldQuery.isFetchingNextPage}
          onLoadMore={() => bldQuery.fetchNextPage()}
        />

        <LevelDropdown
          icon={<Home className="h-3.5 w-3.5" />}
          label={t("components.multiBedSelector.labels.apartment")}
          placeholder={t("components.multiBedSelector.placeholders.apartment")}
          items={filteredApartments}
          selectedIds={selApartmentIds}
          onToggle={toggleApartment}
          disabled={disabled || selBuildingIds.length === 0}
          emptyMessage={
            selBuildingIds.length === 0
              ? t("components.multiBedSelector.empty.selectBuildingFirst")
              : t("components.multiBedSelector.empty.noApartments")
          }
          isLoadingMore={aptQuery.isFetchingNextPage}
          onLoadMore={() => aptQuery.fetchNextPage()}
        />

        <LevelDropdown
          icon={<DoorOpen className="h-3.5 w-3.5" />}
          label={t("components.multiBedSelector.labels.room")}
          placeholder={t("components.multiBedSelector.placeholders.room")}
          items={filteredRooms}
          selectedIds={selRoomIds}
          onToggle={toggleRoom}
          disabled={disabled || selApartmentIds.length === 0}
          emptyMessage={
            selApartmentIds.length === 0
              ? t("components.multiBedSelector.empty.selectApartmentFirst")
              : t("components.multiBedSelector.empty.noRooms")
          }
          isLoadingMore={roomQuery.isFetchingNextPage}
          onLoadMore={() => roomQuery.fetchNextPage()}
        />

        <LevelDropdown
          icon={<BedDouble className="h-3.5 w-3.5" />}
          label={t("components.multiBedSelector.labels.bed")}
          placeholder={t("components.multiBedSelector.placeholders.bed")}
          items={filteredBeds}
          selectedIds={value}
          onToggle={toggleBed}
          disabled={disabled || selRoomIds.length === 0}
          emptyMessage={
            selRoomIds.length === 0
              ? t("components.multiBedSelector.empty.selectRoomFirst")
              : t("components.multiBedSelector.empty.noBeds")
          }
          isLoadingMore={bedQuery.isFetchingNextPage}
          onLoadMore={() => bedQuery.fetchNextPage()}
        />
      </div>

      {value.length > 0 && (
        <p className="text-muted-foreground text-xs">
          {t.rich("components.multiBedSelector.bedsSelected", {
            count: value.length,
            highlight: (chunks) => (
              <span className="font-semibold text-[var(--primary)]">{chunks}</span>
            ),
          })}
        </p>
      )}
    </div>
  );
}
