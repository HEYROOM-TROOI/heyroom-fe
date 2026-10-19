"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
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
  const roomQuery = useGetRoomById(roomId);
  const room = roomQuery.data?.data;
  const resolvedPropertyId = room?.property_id ?? propertyId;
  const propertyQuery = useGetPropertyById(resolvedPropertyId ?? "", {
    query: { enabled: Boolean(resolvedPropertyId) },
  });
  const property = propertyQuery.data?.data;
  const propertyName = property?.name ?? "Nơi cho thuê";
  const roomName = room?.name ?? "Phòng";
  const propertyHref = resolvedPropertyId
    ? `/properties/${resolvedPropertyId}`
    : "/properties";
  const detailHref = `/rooms/${roomId}${resolvedPropertyId ? `?propertyId=${resolvedPropertyId}` : ""}`;

  return (
    <PageHeader
      title={mode === "edit" ? `Chỉnh sửa ${roomName}` : roomName}
      description={room?.code ? `Mã phòng: ${room.code}` : undefined}
      breadcrumbs={[
        { label: "Tài sản cho thuê", href: "/properties" },
        ...(resolvedPropertyId ? [{ label: propertyName, href: propertyHref }] : []),
        { label: roomName, href: mode === "edit" ? detailHref : undefined },
        ...(mode === "edit" ? [{ label: "Chỉnh sửa" }] : []),
      ]}
      actions={
        <Link href={mode === "edit" ? detailHref : propertyHref}>
          <Button variant="outline" leftIcon={<ArrowLeft className="size-4" />}>
            {mode === "edit" ? "Quay về chi tiết" : "Về nơi cho thuê"}
          </Button>
        </Link>
      }
    />
  );
}
