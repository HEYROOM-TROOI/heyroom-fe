"use client";

import { useTranslations } from "next-intl";
import { ArrowLeft, CalendarDays, DoorOpen, Mail, Phone, UserRound } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { useGetRoomById } from "@/api/endpoints/room";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Spinner } from "@/components/ui/spinner";
import { useFormat } from "@/lib/i18n/use-format";
import { useResidents } from "@/lib/api/resident-domain";
import { RoomEditForm } from "../edit/_components/RoomEditForm";

export function RoomDetailContent({
  roomId,
  propertyId,
}: {
  roomId: string;
  propertyId?: string;
}) {
  const t = useTranslations("rooms");
  const fmt = useFormat();
  const roomQuery = useGetRoomById(roomId);
  const residentsQuery = useResidents({
    page: 1,
    pageSize: 100,
    room_id: roomId,
    status: "ACTIVE",
  });

  if (roomQuery.isLoading) {
    return (
      <div className="py-12">
        <Spinner />
      </div>
    );
  }

  if (roomQuery.isError || !roomQuery.data?.data) {
    return (
      <EmptyState
        icon={<DoorOpen className="size-7" />}
        title={t("rooms.detail.notFoundTitle")}
        description={t("rooms.detail.notFoundDescription")}
        action={
          <Button asChild variant="outline" leftIcon={<ArrowLeft className="size-4" />}>
            <Link href={propertyId ? `/properties/${propertyId}` : "/properties"}>
              {t("rooms.detail.backToProperty")}
            </Link>
          </Button>
        }
      />
    );
  }

  const residents = (residentsQuery.data?.data?.rows ?? []).filter((resident) => {
    const activeStays =
      resident.stays?.filter((stay) => stay.derived_status === "ACTIVE") ?? [];
    return activeStays.length === 0 || activeStays.some((stay) => stay.room_id === roomId);
  });

  return (
    <div className="space-y-6">
      <RoomEditForm roomId={roomId} mode="view" />

      <Card>
        <CardHeader className="flex-row items-center justify-between gap-3">
          <div>
            <CardTitle>{t("rooms.detail.residentsTitle")}</CardTitle>
            <p className="mt-1 text-sm text-slate-500">
              {t("rooms.detail.residentsDescription")}
            </p>
          </div>
          {!residentsQuery.isLoading && !residentsQuery.isError ? (
            <Badge variant={residents.length > 0 ? "success" : "secondary"}>
              {t("rooms.detail.residentCount", { count: residents.length })}
            </Badge>
          ) : null}
        </CardHeader>
        <CardContent>
          {residentsQuery.isLoading ? (
            <div
              className="h-28 animate-pulse rounded-xl bg-slate-100"
              aria-label={t("rooms.detail.loadingResidentsAria")}
            />
          ) : residentsQuery.isError ? (
            <p
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
            >
              {t("rooms.detail.residentsLoadError")}
            </p>
          ) : residents.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-5 text-sm text-slate-600">
              {t("rooms.detail.noResidents")}
            </div>
          ) : (
            <div className="grid gap-3 lg:grid-cols-2">
              {residents.map((resident) => {
                const activeStay = resident.stays?.find(
                  (stay) => stay.derived_status === "ACTIVE" && stay.room_id === roomId,
                );

                return (
                  <Link
                    key={resident.id}
                    href={`/tenants/${resident.id}`}
                    className="group rounded-xl border border-slate-200 p-4 transition hover:border-[#d8a66d] hover:bg-[#fffaf4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70]"
                  >
                    <div className="flex items-start gap-3">
                      <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-600 group-hover:bg-white">
                        <UserRound className="size-5" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold text-slate-950 group-hover:text-[#9a4b11]">
                          {resident.full_name}
                        </p>
                        <div className="mt-2 grid gap-1.5 text-sm text-slate-600 sm:grid-cols-2">
                          <span className="flex min-w-0 items-center gap-1.5">
                            <Phone className="size-3.5 shrink-0" />
                            <span className="truncate">
                              {resident.phone || t("rooms.detail.noPhone")}
                            </span>
                          </span>
                          <span className="flex min-w-0 items-center gap-1.5">
                            <Mail className="size-3.5 shrink-0" />
                            <span className="truncate">
                              {resident.email || t("rooms.detail.noEmail")}
                            </span>
                          </span>
                          <span className="flex items-center gap-1.5 sm:col-span-2">
                            <CalendarDays className="size-3.5 shrink-0" />
                            {t("rooms.detail.moveInLabel", {
                              date: activeStay?.move_in_at
                                ? fmt.date(activeStay.move_in_at)
                                : t("rooms.detail.notUpdated"),
                            })}
                          </span>
                        </div>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
