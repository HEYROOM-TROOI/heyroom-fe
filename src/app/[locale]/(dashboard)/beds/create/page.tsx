import { getTranslations } from "next-intl/server";
import { ArrowLeft } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { BedCreateForm } from "./_components/BedCreateForm";

export default async function BedCreatePage() {
  const t = await getTranslations("rooms");
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t("beds.create.title")}
        description={t("beds.create.description")}
        actions={
          <Link href="/beds">
            <Button variant="outline" leftIcon={<ArrowLeft className="h-4 w-4" />}>
              {t("common.back")}
            </Button>
          </Link>
        }
      />
      <BedCreateForm />
    </div>
  );
}
