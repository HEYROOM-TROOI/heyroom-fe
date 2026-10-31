import { getTranslations } from "next-intl/server";
import { PageHeader } from "@/components/layout/page-header";
import { ApartmentEditForm } from "./edit/_components/ApartmentEditForm";

export default async function ApartmentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const t = await getTranslations("rooms");

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t("apartments.detail.title")}
        description={t("apartments.detail.idDescription", { id })}
      />
      <ApartmentEditForm apartmentId={id} mode="view" />
    </div>
  );
}
