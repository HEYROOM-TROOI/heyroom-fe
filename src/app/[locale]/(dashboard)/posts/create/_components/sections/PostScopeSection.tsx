"use client";

import { useMemo } from "react";
import { useTranslations } from "next-intl";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import { useGetBuildings } from "@/api/endpoints/buildings";
import { useGetRooms } from "@/api/endpoints/rooms";
import type { PostScopeSectionCreateProps, ApiRow } from "../../../_types";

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

function getName(row: ApiRow) {
  return String(
    row.name ??
      row.title ??
      row.code ??
      row.room_number ??
      row.roomNumber ??
      row.bed_number ??
      row.bedNumber ??
      "",
  );
}

export function PostScopeSection({
  selectedBuilding,
  selectedRooms,
  onBuildingChange,
  onRoomToggle,
}: PostScopeSectionCreateProps) {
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
        enabled: Boolean(selectedBuilding && selectedBuilding !== ALL_BUILDINGS_VALUE),
      },
    },
  );

  const buildings = useMemo(() => {
    return getRows(buildingsData)
      .map((item) => ({
        value: getId(item),
        label: getName(item) || t("posts.scope.unnamed"),
      }))
      .filter((item) => item.value);
  }, [buildingsData, t]);

  const buildingOptionsWithAll = useMemo(() => {
    return [
      {
        value: ALL_BUILDINGS_VALUE,
        label: t("posts.scope.allBuildingsOption"),
      },
      ...buildings,
    ];
  }, [buildings, t]);

  const rooms = useMemo(() => {
    return getRows(roomsData)
      .map((item) => {
        const buildingObj = item.building as Record<string, unknown> | undefined;
        return {
          id: String(item.id ?? ""),
          name: String(
            item.name ??
              item.room_name ??
              item.roomName ??
              item.code ??
              item.room_number ??
              item.roomNumber ??
              "",
          ),
          buildingId: String(item.building_id ?? item.buildingId ?? buildingObj?.id ?? ""),
        };
      })
      .filter((item) => item.id)
      .filter((item) => {
        if (!selectedBuilding || selectedBuilding === "all") {
          return false;
        }

        if (item.buildingId) {
          return item.buildingId === selectedBuilding;
        }

        return true;
      });
  }, [roomsData, selectedBuilding]);

  const isAllBuildings = selectedBuilding === ALL_BUILDINGS_VALUE;

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("posts.scope.sectionTitle")}</CardTitle>
      </CardHeader>

      <CardContent>
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-gray-700">
              {t("posts.scope.buildingLabel")}
            </label>
            <Select
              options={buildingOptionsWithAll}
              value={selectedBuilding}
              onChange={(event) => onBuildingChange(event.target.value)}
              disabled={isLoadingBuildings}
            />
          </div>

          {isBuildingsError && (
            <p className="text-sm text-red-500">{t("posts.scope.buildingsError")}</p>
          )}

          {isAllBuildings && (
            <p className="rounded-lg bg-green-50 px-3 py-2 text-sm text-green-700">
              {t("posts.scope.allBuildingsHint")}
            </p>
          )}

          {selectedBuilding && !isAllBuildings && (
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-gray-700">
                {t("posts.scope.roomLabel")}
              </label>

              {isLoadingRooms && (
                <p className="text-sm text-gray-500">{t("posts.scope.roomsLoading")}</p>
              )}

              {isRoomsError && (
                <p className="text-sm text-red-500">{t("posts.scope.roomsError")}</p>
              )}

              {!isLoadingRooms && rooms.length === 0 && (
                <p className="text-sm text-gray-500">{t("posts.scope.roomsEmptyCreate")}</p>
              )}

              <div className="flex max-h-48 flex-col gap-2 overflow-y-auto rounded-lg border border-gray-100 p-3">
                {rooms.map((room) => (
                  <div key={room.id} className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id={room.id}
                      checked={selectedRooms.includes(room.id)}
                      onChange={() => onRoomToggle(room.id)}
                      className="h-4 w-4 rounded"
                    />

                    <label htmlFor={room.id} className="text-sm text-gray-700">
                      {room.name}
                    </label>
                  </div>
                ))}
              </div>

              {selectedRooms.length > 0 && (
                <p className="text-xs text-gray-500">
                  {t("posts.scope.roomsSelected", { count: selectedRooms.length })}
                </p>
              )}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
