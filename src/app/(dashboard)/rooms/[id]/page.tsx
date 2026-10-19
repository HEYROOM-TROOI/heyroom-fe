import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { RoomDetailContent } from "./_components/RoomDetailContent";

export default async function RoomDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ propertyId?: string }>;
}) {
  const [{ id }, query] = await Promise.all([params, searchParams]);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Chi tiết phòng"
        description={`ID: ${id}`}
        breadcrumbs={[
          { label: "Tài sản cho thuê", href: "/properties" },
          ...(query.propertyId
            ? [{ label: "Tổng quan", href: `/properties/${query.propertyId}` }]
            : []),
          { label: "Chi tiết phòng" },
        ]}
        actions={
          query.propertyId ? (
            <Link href={`/properties/${query.propertyId}`}>
              <Button variant="outline" leftIcon={<ArrowLeft className="size-4" />}>
                Về tổng quan
              </Button>
            </Link>
          ) : undefined
        }
      />
      <RoomDetailContent roomId={id} propertyId={query.propertyId} />
    </div>
  );
}
