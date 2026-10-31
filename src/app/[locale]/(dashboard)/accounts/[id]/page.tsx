import { PageHeader } from "@/components/layout/page-header";
import { getTranslations } from "next-intl/server";

export default async function AccountDetailPage({ params }: { params: { id: string } }) {
  const t = await getTranslations("dashboard");
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t("accounts.detailTitle")}
        description={t("accounts.detailId", { id: params.id })}
      />
    </div>
  );
}
