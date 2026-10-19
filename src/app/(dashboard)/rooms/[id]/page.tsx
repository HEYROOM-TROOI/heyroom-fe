import { RoomDetailContent } from "./_components/RoomDetailContent";
import { RoomPageHeader } from "./_components/RoomPageHeader";

export default async function RoomDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ propertyId?: string }>;
}) {
  const [{ id }, query] = await Promise.all([params, searchParams]);

  return (
    <div className="flex flex-col gap-6">
      <RoomPageHeader roomId={id} propertyId={query.propertyId} mode="detail" />
      <RoomDetailContent roomId={id} propertyId={query.propertyId} />
    </div>
  );
}
