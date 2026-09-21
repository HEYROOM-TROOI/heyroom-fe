import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { RoomCreateForm } from "./_components/RoomCreateForm";

export default function RoomCreatePage() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Thêm phòng mới"
        description="Tạo phòng mới trong hệ thống"
        actions={
          <Link href="/rooms">
            <Button variant="outline" leftIcon={<ArrowLeft className="h-4 w-4" />}>
              Quay lại
            </Button>
          </Link>
        }
      />
      <RoomCreateForm />
    </div>
  );
}
