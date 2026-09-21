import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { ApartmentCreateForm } from "./_components/ApartmentCreateForm";

export default function ApartmentCreatePage() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Thêm căn hộ mới"
        description="Tạo căn hộ mới trong hệ thống"
        actions={
          <Link href="/apartments">
            <Button variant="outline" leftIcon={<ArrowLeft className="h-4 w-4" />}>
              Quay lại
            </Button>
          </Link>
        }
      />
      <ApartmentCreateForm />
    </div>
  );
}
