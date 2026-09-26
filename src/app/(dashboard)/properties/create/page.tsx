import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { PropertyForm } from "./_components/PropertyForm";

export default function PropertyCreatePage() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Thêm tài sản"
        description="Tạo tài sản gốc cho cấu trúc nhà trọ"
        actions={
          <Link href="/properties">
            <Button variant="outline" leftIcon={<ArrowLeft className="h-4 w-4" />}>
              Quay lại
            </Button>
          </Link>
        }
      />
      <PropertyForm />
    </div>
  );
}
