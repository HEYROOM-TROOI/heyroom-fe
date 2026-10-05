import { PageHeader } from "@/components/layout/page-header";
import { SettingsTabs } from "./_components/SettingsTabs";

export default function SettingsPage() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Cấu hình hệ thống"
        description="Kiểm kê cấu hình nền tảng theo nhóm. Chỉ quản trị viên mới có quyền truy cập; giá trị cấu hình chưa được chỉnh sửa từ màn hình này."
      />
      <SettingsTabs />
    </div>
  );
}
