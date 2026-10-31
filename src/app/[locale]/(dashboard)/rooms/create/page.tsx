import { getTranslations } from "next-intl/server";
import { ArrowLeft } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { RoomCreateForm } from "./_components/RoomCreateForm";

export default async function RoomCreatePage() {
  const t = await getTranslations("rooms");
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t("rooms.create.title")}
        description={t("rooms.create.description")}
        actions={
          <Link href="/rooms">
            <Button variant="outline" leftIcon={<ArrowLeft className="h-4 w-4" />}>
              {t("common.back")}
            </Button>
          </Link>
        }
      />
      <RoomCreateForm />
    </div>
  );
}
