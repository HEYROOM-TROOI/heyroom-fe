import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { BedCreateForm } from "./_components/BedCreateForm";

export default function BedCreatePage() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Thêm giường mới"
        description="Tạo giường mới trong hệ thống"
        actions={
          <Link href="/beds">
            <Button variant="outline" leftIcon={<ArrowLeft className="h-4 w-4" />}>
              Quay lại
            </Button>
          </Link>
        }
      />
      <BedCreateForm />
    </div>
  );
}
