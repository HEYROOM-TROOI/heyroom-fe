import { PropertyContextPageHeader } from "../../_components/PropertyContextPageHeader";
import { PropertyRoomCreateForm } from "./_components/PropertyRoomCreateForm";

export default async function PropertyRoomCreatePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ buildingId?: string; floor?: string }>;
}) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const parsedFloor = Number(query.floor);

  return (
    <div className="flex flex-col gap-6">
      <PropertyContextPageHeader
        propertyId={id}
        title="Thêm phòng"
        currentLabel="Thêm phòng"
        description={
          Number.isFinite(parsedFloor) ? `Thêm phòng vào tầng ${parsedFloor}` : undefined
        }
      />
      <PropertyRoomCreateForm
        propertyId={id}
        buildingId={query.buildingId}
        floor={Number.isFinite(parsedFloor) ? parsedFloor : undefined}
      />
    </div>
  );
}
