"use client";

import { useTranslations } from "next-intl";
import { ArrowLeft } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { useGetPropertyById } from "@/api/endpoints/property";
import { useGetRoomById } from "@/api/endpoints/room";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";

interface RoomPageHeaderProps {
  roomId: string;
  propertyId?: string;
  mode: "detail" | "edit";
}

export function RoomPageHeader({ roomId, propertyId, mode }: RoomPageHeaderProps) {
  const t = useTranslations("rooms");
  const roomQuery = useGetRoomById(roomId);
  const room = roomQuery.data?.data;
  const resolvedPropertyId = room?.property_id ?? propertyId;
  const propertyQuery = useGetPropertyById(resolvedPropertyId ?? "", {
    query: { enabled: Boolean(resolvedPropertyId) },
  });
  const property = propertyQuery.data?.data;
  const propertyName = property?.name ?? t("rooms.header.propertyFallback");
  const roomName = room?.name ?? t("rooms.header.roomFallback");
  const propertyHref = resolvedPropertyId
    ? `/properties/${resolvedPropertyId}`
    : "/properties";
  const detailHref = `/rooms/${roomId}${resolvedPropertyId ? `?propertyId=${resolvedPropertyId}` : ""}`;

  return (
    <PageHeader
      title={mode === "edit" ? t("rooms.header.editTitle", { name: roomName }) : roomName}
      description={
        room?.code ? t("rooms.header.codeDescription", { code: room.code }) : undefined
      }
      breadcrumbs={[
        { label: t("rooms.header.propertiesBreadcrumb"), href: "/properties" },
        ...(resolvedPropertyId ? [{ label: propertyName, href: propertyHref }] : []),
        { label: roomName, href: mode === "edit" ? detailHref : undefined },
        ...(mode === "edit" ? [{ label: t("rooms.header.editBreadcrumb") }] : []),
      ]}
      actions={
        <Link href={mode === "edit" ? detailHref : propertyHref}>
          <Button variant="outline" leftIcon={<ArrowLeft className="size-4" />}>
            {mode === "edit"
              ? t("rooms.header.backToDetail")
              : t("rooms.header.backToProperty")}
          </Button>
        </Link>
      }
    />
  );
}
