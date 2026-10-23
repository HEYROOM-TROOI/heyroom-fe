import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { RentalSetupForm } from "./_components/RentalSetupForm";

export default function PropertyCreatePage() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Thêm nơi cho thuê"
        description="Chọn mô hình phù hợp, hệ thống sẽ tự thiết lập tầng và phòng"
        breadcrumbs={[
          { label: "Tài sản cho thuê", href: "/properties" },
          { label: "Thêm nơi cho thuê" },
        ]}
        actions={
          <Link href="/properties">
            <Button variant="outline" leftIcon={<ArrowLeft className="h-4 w-4" />}>
              Quay lại
            </Button>
          </Link>
        }
      />
      <RentalSetupForm />
    </div>
  );
}
