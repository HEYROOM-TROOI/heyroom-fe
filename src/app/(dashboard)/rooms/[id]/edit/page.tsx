import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { RoomEditForm } from "./_components/RoomEditForm";

export default async function RoomEditPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ propertyId?: string }>;
}) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const detailHref = `/rooms/${id}${query.propertyId ? `?propertyId=${query.propertyId}` : ""}`;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Chỉnh sửa phòng"
        breadcrumbs={[
          { label: "Tài sản cho thuê", href: "/properties" },
          ...(query.propertyId
            ? [{ label: "Tổng quan", href: `/properties/${query.propertyId}` }]
            : []),
          { label: "Chi tiết phòng", href: detailHref },
          { label: "Chỉnh sửa" },
        ]}
        actions={
          <Link href={detailHref}>
            <Button variant="outline" leftIcon={<ArrowLeft className="size-4" />}>
              Quay về chi tiết
            </Button>
          </Link>
        }
      />
      <RoomEditForm roomId={id} />
    </div>
  );
}
