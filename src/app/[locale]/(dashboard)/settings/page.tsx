import { getTranslations } from "next-intl/server";
import { PageHeader } from "@/components/layout/page-header";
import { SettingsTabs } from "./_components/SettingsTabs";

export default async function SettingsPage() {
  const t = await getTranslations("content");
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={t("settings.title")} description={t("settings.description")} />
      <SettingsTabs />
    </div>
  );
}
