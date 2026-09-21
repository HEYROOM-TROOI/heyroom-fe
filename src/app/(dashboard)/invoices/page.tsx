import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

export default function InvoicesPage() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Hóa đơn"
        description="Quản lý hóa đơn và trạng thái thanh toán"
        actions={<Button leftIcon={<Plus className="h-4 w-4" />}>Tạo hóa đơn</Button>}
      />
    </div>
  );
}
