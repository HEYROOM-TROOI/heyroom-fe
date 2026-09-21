import Link from "next/link";
import { ArrowLeft, Save } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function IssueCreateForm() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Ghi nhận sự cố"
        description="Tạo sự cố từ phía admin khi cư dân báo trực tiếp"
        actions={
          <div className="flex gap-2">
            <Link href="/issues">
              <Button variant="outline" leftIcon={<ArrowLeft className="h-4 w-4" />}>
                Hủy
              </Button>
            </Link>
            <Button leftIcon={<Save className="h-4 w-4" />}>Tạo sự cố</Button>
          </div>
        }
      />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="flex flex-col gap-6 xl:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Thông tin sự cố</CardTitle>
            </CardHeader>
            <CardContent className="mt-4">
              <div className="flex flex-col gap-4">
                <Input label="Tiêu đề sự cố *" placeholder="Mô tả ngắn gọn vấn đề" required />
                <Textarea
                  label="Mô tả chi tiết"
                  placeholder="Mô tả đầy đủ triệu chứng, thời điểm xảy ra, đã thử xử lý gì..."
                  rows={5}
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Vị trí xảy ra</CardTitle>
            </CardHeader>
            <CardContent className="mt-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Select
                  label="Tòa nhà"
                  options={[
                    { value: "", label: "Chọn tòa nhà" },
                    { value: "toa-a", label: "Tòa A" },
                    { value: "toa-b", label: "Tòa B" },
                  ]}
                />
                <Select label="Căn hộ" options={[{ value: "", label: "Chọn căn hộ" }]} />
                <Select label="Phòng" options={[{ value: "", label: "Chọn phòng" }]} />
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="flex flex-col gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Phân loại</CardTitle>
            </CardHeader>
            <CardContent className="mt-4">
              <div className="flex flex-col gap-4">
                <Select
                  label="Loại sự cố *"
                  options={[
                    { value: "electrical", label: "Điện" },
                    { value: "plumbing", label: "Nước" },
                    { value: "structural", label: "Kết cấu" },
                    { value: "appliance", label: "Thiết bị" },
                    { value: "internet", label: "Internet / WiFi" },
                    { value: "cleaning", label: "Vệ sinh" },
                    { value: "security", label: "An ninh" },
                    { value: "other", label: "Khác" },
                  ]}
                  required
                />
                <Select
                  label="Mức độ *"
                  options={[
                    { value: "low", label: "Thấp" },
                    { value: "medium", label: "Trung bình" },
                    { value: "high", label: "Cao" },
                    { value: "critical", label: "Khẩn cấp" },
                  ]}
                  required
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Người báo sự cố</CardTitle>
            </CardHeader>
            <CardContent className="mt-4">
              <Select
                label="Cư dân"
                options={[
                  { value: "", label: "Chọn cư dân" },
                  { value: "1", label: "Nguyễn Văn An (A101)" },
                  { value: "2", label: "Trần Thị Bình (B205)" },
                ]}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Phân công</CardTitle>
            </CardHeader>
            <CardContent className="mt-4">
              <Select
                label="Kỹ thuật viên"
                options={[
                  { value: "", label: "Phân công sau" },
                  { value: "t1", label: "Kỹ thuật Minh" },
                  { value: "t2", label: "Kỹ thuật Hùng" },
                ]}
              />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
