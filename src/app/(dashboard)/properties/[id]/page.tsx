import { PageHeader } from "@/components/layout/page-header";
import { PropertyEditForm } from "./edit/_components/PropertyEditForm";

export default async function PropertyDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Chi tiết tài sản" description={`ID: ${id}`} />
      <PropertyEditForm propertyId={id} mode="view" />
    </div>
  );
}
