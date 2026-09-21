import { PageHeader } from "@/components/layout/page-header";
import { ApartmentEditForm } from "./edit/_components/ApartmentEditForm";

export default async function ApartmentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Chi tiết căn hộ" description={`ID: ${id}`} />
      <ApartmentEditForm apartmentId={id} mode="view" />
    </div>
  );
}
