import { PropertyContextPageHeader } from "../_components/PropertyContextPageHeader";
import { PropertyEditForm } from "./_components/PropertyEditForm";

export default async function PropertyEditPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <div className="flex flex-col gap-6">
      <PropertyContextPageHeader
        propertyId={id}
        title="Chỉnh sửa nơi cho thuê"
        currentLabel="Chỉnh sửa"
      />
      <PropertyEditForm propertyId={id} />
    </div>
  );
}
