"use client";

import Link from "next/link";
import { ArrowLeft, DoorOpen } from "lucide-react";
import { useGetRoomById } from "@/api/endpoints/room";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Spinner } from "@/components/ui/spinner";
import { RoomEditForm } from "../edit/_components/RoomEditForm";

export function RoomDetailContent({
  roomId,
  propertyId,
}: {
  roomId: string;
  propertyId?: string;
}) {
  const roomQuery = useGetRoomById(roomId);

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
        title="Không tìm thấy phòng"
        description="Phòng này có thể đã được xóa hoặc không còn tồn tại."
        action={
          <Button asChild variant="outline" leftIcon={<ArrowLeft className="size-4" />}>
            <Link href={propertyId ? `/properties/${propertyId}` : "/properties"}>
              Quay về nơi cho thuê
            </Link>
          </Button>
        }
      />
    );
  }

  return <RoomEditForm roomId={roomId} mode="view" />;
}
