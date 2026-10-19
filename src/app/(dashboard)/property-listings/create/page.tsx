import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { ListingCreateForm } from "./_components/ListingCreateForm";

export default function PropertyListingCreatePage() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Tạo quảng bá địa điểm"
        description="Chuẩn bị nội dung hiển thị trên trang tìm phòng."
        breadcrumbs={[
          { label: "Tài sản cho thuê", href: "/properties" },
          { label: "Quảng bá địa điểm", href: "/property-listings" },
          { label: "Tạo mới" },
        ]}
        actions={
          <Link href="/property-listings">
            <Button variant="outline" leftIcon={<ArrowLeft className="size-4" />}>
              Quay lại
            </Button>
          </Link>
        }
      />
      <ListingCreateForm />
    </div>
  );
}
