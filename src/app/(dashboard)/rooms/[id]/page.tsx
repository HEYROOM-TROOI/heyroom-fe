import { PageHeader } from "@/components/layout/page-header";
import { RoomEditForm } from "./edit/_components/RoomEditForm";

export default async function RoomDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Chi tiết phòng" description={`ID: ${id}`} />
      <RoomEditForm roomId={id} mode="view" />
    </div>
  );
}
