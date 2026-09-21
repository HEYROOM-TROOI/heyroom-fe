import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { BuildingCreateForm } from "./_components/BuildingCreateForm";

export default function BuildingCreatePage() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Thêm tòa nhà mới"
        description="Tạo tòa nhà mới trong hệ thống"
        actions={
          <Link href="/buildings">
            <Button variant="outline" leftIcon={<ArrowLeft className="h-4 w-4" />}>
              Quay lại
            </Button>
          </Link>
        }
      />
      <BuildingCreateForm />
    </div>
  );
}
