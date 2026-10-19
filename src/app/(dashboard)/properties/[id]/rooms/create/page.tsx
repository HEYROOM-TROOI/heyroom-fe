import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { PropertyRoomCreateForm } from "./_components/PropertyRoomCreateForm";

export default async function PropertyRoomCreatePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ buildingId?: string; floor?: string }>;
}) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const parsedFloor = Number(query.floor);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Thêm phòng"
        breadcrumbs={[
          { label: "Tài sản cho thuê", href: "/properties" },
          { label: "Tổng quan", href: `/properties/${id}` },
          { label: "Thêm phòng" },
        ]}
        description={
          Number.isFinite(parsedFloor) ? `Thêm phòng vào tầng ${parsedFloor}` : undefined
        }
        actions={
          <Link href={`/properties/${id}`}>
            <Button variant="outline" leftIcon={<ArrowLeft className="size-4" />}>
              Về tổng quan
            </Button>
          </Link>
        }
      />
      <PropertyRoomCreateForm
        propertyId={id}
        buildingId={query.buildingId}
        floor={Number.isFinite(parsedFloor) ? parsedFloor : undefined}
      />
    </div>
  );
}
