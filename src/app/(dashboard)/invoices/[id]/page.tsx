import { PageHeader } from "@/components/layout/page-header";

export default function InvoiceDetailPage({ params }: { params: { id: string } }) {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Chi tiết hóa đơn" description={`ID: ${params.id}`} />
    </div>
  );
}
