"use client";

import { useMemo } from "react";
import { useTranslations } from "next-intl";
import { Building2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import { useGetBuildings } from "@/api/endpoints/buildings";
import { useGetRooms } from "@/api/endpoints/rooms";
import type { PostScopeSectionProps, ApiRow } from "../../../../_types";

const ALL_BUILDINGS_VALUE = "all";

function getRows(response: unknown): ApiRow[] {
  const res = response as Record<string, unknown>;
  if (!res) return [];

  const getNestedRows = (obj: unknown, path: string[]): unknown => {
    let current: unknown = obj;
    for (const key of path) {
      if (
        current &&
        typeof current === "object" &&
        key in (current as Record<string, unknown>)
      ) {
        current = (current as Record<string, unknown>)[key];
      } else {
        return undefined;
      }
    }
    return current;
  };

  const candidates = [
    getNestedRows(res, ["data", "rows"]),
    getNestedRows(res, ["data", "data", "rows"]),
    getNestedRows(res, ["data", "items"]),
    getNestedRows(res, ["data", "data", "items"]),
    getNestedRows(res, ["data", "resources"]),
    getNestedRows(res, ["data", "data", "resources"]),
    res.rows,
    res.items,
    res.resources,
  ];

  const found = candidates.find(Array.isArray);
  return (found as ApiRow[]) ?? [];
}

function getId(row: ApiRow) {
  return String(row.id ?? row._id ?? "");
}

function getBuildingName(row: ApiRow) {
  return String(
    row.name ?? row.building_name ?? row.buildingName ?? row.code ?? row.display_name ?? "",
  );
}

function getRoomName(row: ApiRow) {
  return String(
    row.name ??
      row.room_name ??
      row.roomName ??
      row.code ??
      row.room_number ??
      row.roomNumber ??
      row.number ??
      "",
  );
}

function getRoomBuildingId(row: ApiRow) {
  const buildingObj = row.building as Record<string, unknown> | undefined;
  return String(
    row.building_id ?? row.buildingId ?? buildingObj?.id ?? buildingObj?.uuid ?? "",
  );
}

export function PostScopeSection({
  selectedBuilding,
  selectedRooms,
  onBuildingChange,
  onRoomToggle,
}: PostScopeSectionProps) {
  const t = useTranslations("content");
  const {
    data: buildingsData,
    isLoading: isLoadingBuildings,
    isError: isBuildingsError,
  } = useGetBuildings({
    page: 1,
    pageSize: 100,
    filters: "deleted_at==null",
  } as Record<string, unknown>);

  const {
    data: roomsData,
    isLoading: isLoadingRooms,
    isError: isRoomsError,
  } = useGetRooms(
    {
      page: 1,
      pageSize: 100,
      filters: "deleted_at==null",
    } as Record<string, unknown>,
    {
      query: {
        enabled: Boolean(
          (selectedBuilding && selectedBuilding !== ALL_BUILDINGS_VALUE) ||
          (Array.isArray(selectedRooms) && selectedRooms.length > 0),
        ),
      },
    },
  );

  const buildings = useMemo(() => {
    return getRows(buildingsData)
      .map((item) => ({
        id: getId(item),
        name: getBuildingName(item),
      }))
      .filter((item) => item.id);
  }, [buildingsData]);

  const buildingOptions = useMemo(() => {
    return [
      {
        value: ALL_BUILDINGS_VALUE,
        label: t("posts.scope.allBuildingsOption"),
      },
      ...buildings.map((building) => ({
        value: building.id,
        label: building.name || t("posts.scope.unnamed"),
      })),
    ];
  }, [buildings, t]);

  const rooms = useMemo(() => {
    return getRows(roomsData)
      .map((item) => ({
        id: getId(item),
        name: getRoomName(item),
        buildingId: getRoomBuildingId(item),
      }))
      .filter((item) => item.id)
      .filter((item) => {
        if (!selectedBuilding || selectedBuilding === ALL_BUILDINGS_VALUE) {
          return selectedRooms.includes(item.id);
        }

        if (item.buildingId) {
          return item.buildingId === selectedBuilding;
        }

        return true;
      });
  }, [roomsData, selectedBuilding, selectedRooms]);

  const isAllBuildings = selectedBuilding === ALL_BUILDINGS_VALUE;
  const shouldShowRooms = (!isAllBuildings && selectedBuilding) || selectedRooms.length > 0;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Building2 className="h-5 w-5" />
          {t("posts.scope.sectionTitle")}
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700">
            {t("posts.scope.buildingLabel")}
          </label>

          <Select
            options={buildingOptions}
            value={selectedBuilding || ALL_BUILDINGS_VALUE}
            onChange={(event) => onBuildingChange(event.target.value)}
            disabled={isLoadingBuildings}
          />

          {isBuildingsError && (
            <p className="text-xs text-red-500">{t("posts.scope.buildingsError")}</p>
          )}
        </div>

        {isAllBuildings && selectedRooms.length === 0 && (
          <p className="rounded-lg bg-green-50 px-3 py-2 text-sm text-green-700">
            {t("posts.scope.allBuildingsHint")}
          </p>
        )}

        {shouldShowRooms && (
          <div className="space-y-3">
            <label className="text-sm font-medium text-gray-700">
              {t("posts.scope.roomLabel")}
            </label>

            {isLoadingRooms && (
              <p className="text-xs text-gray-500">{t("posts.scope.roomsLoading")}</p>
            )}

            {isRoomsError && (
              <p className="text-xs text-red-500">{t("posts.scope.roomsError")}</p>
            )}

            {!isLoadingRooms && rooms.length === 0 && (
              <p className="text-xs text-gray-500">{t("posts.scope.roomsEmptyEdit")}</p>
            )}

            {rooms.length > 0 && (
              <div className="max-h-56 space-y-2 overflow-y-auto rounded-lg border border-gray-100 p-3">
                {rooms.map((room) => {
                  const checked = selectedRooms.includes(room.id);

                  return (
                    <label
                      key={room.id}
                      className="flex cursor-pointer items-center gap-2 text-sm text-gray-700 select-none"
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => onRoomToggle(room.id)}
                        className="h-4 w-4 cursor-pointer rounded border-gray-300"
                      />

                      <span>{room.name}</span>
                    </label>
                  );
                })}
              </div>
            )}

            {selectedRooms.length > 0 && (
              <p className="text-xs text-gray-500">
                {t("posts.scope.roomsSelected", { count: selectedRooms.length })}
              </p>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
