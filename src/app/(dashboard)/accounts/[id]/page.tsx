import { PageHeader } from "@/components/layout/page-header";

export default function AccountDetailPage({ params }: { params: { id: string } }) {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Chi tiết tài khoản" description={`ID: ${params.id}`} />
    </div>
  );
}
