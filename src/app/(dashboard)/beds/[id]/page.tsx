import { PageHeader } from "@/components/layout/page-header";
import { BedEditForm } from "./edit/_components/BedEditForm";

export default async function BedDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Chi tiết giường" description={`ID: ${id}`} />
      <BedEditForm bedId={id} mode="view" />
    </div>
  );
}
