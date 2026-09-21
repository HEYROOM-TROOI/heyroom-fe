import { PageHeader } from "@/components/layout/page-header";
import { BuildingEditForm } from "./edit/_components/BuildingEditForm";

export default async function BuildingDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Chi tiết tòa nhà" description={`ID: ${id}`} />
      <BuildingEditForm buildingId={id} mode="view" />
    </div>
  );
}
