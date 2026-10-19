import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { PropertyEditForm } from "./_components/PropertyEditForm";

export default async function PropertyEditPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Chỉnh sửa nơi cho thuê"
        breadcrumbs={[
          { label: "Tài sản cho thuê", href: "/properties" },
          { label: "Tổng quan", href: `/properties/${id}` },
          { label: "Chỉnh sửa" },
        ]}
        actions={
          <Link href={`/properties/${id}`}>
            <Button variant="outline" leftIcon={<ArrowLeft className="size-4" />}>
              Về tổng quan
            </Button>
          </Link>
        }
      />
      <PropertyEditForm propertyId={id} />
    </div>
  );
}
