import { RoomPageHeader } from "../_components/RoomPageHeader";
import { RoomEditForm } from "./_components/RoomEditForm";

export default async function RoomEditPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ propertyId?: string }>;
}) {
  const [{ id }, query] = await Promise.all([params, searchParams]);

  return (
    <div className="flex flex-col gap-6">
      <RoomPageHeader roomId={id} propertyId={query.propertyId} mode="edit" />
      <RoomEditForm roomId={id} />
    </div>
  );
}
