import { PageHeader } from "@/components/layout/page-header";
import { SettingsTabs } from "./_components/SettingsTabs";

export default function SettingsPage() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Cấu hình hệ thống"
        description="Cac thiet lap chung cho toan bo he thong HeyRoom Admin"
      />
      <SettingsTabs />
    </div>
  );
}
