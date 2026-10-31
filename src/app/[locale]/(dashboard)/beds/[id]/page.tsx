import { getTranslations } from "next-intl/server";
import { PageHeader } from "@/components/layout/page-header";
import { BedEditForm } from "./edit/_components/BedEditForm";

export default async function BedDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const t = await getTranslations("rooms");

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t("beds.detail.title")}
        description={t("beds.detail.idDescription", { id })}
      />
      <BedEditForm bedId={id} mode="view" />
    </div>
  );
}
