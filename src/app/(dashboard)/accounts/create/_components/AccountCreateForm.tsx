"use client";

import Link from "next/link";
import { ArrowLeft, Save } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function AccountCreateForm() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Thêm tài khoản nội bộ"
        description="Tạo tài khoản và phân quyền cho nhân sự"
        actions={
          <div className="flex gap-2">
            <Link href="/accounts">
              <Button variant="outline" leftIcon={<ArrowLeft className="h-4 w-4" />}>
                Hủy
              </Button>
            </Link>
            <Button leftIcon={<Save className="h-4 w-4" />}>Tạo tài khoản</Button>
          </div>
        }
      />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Thông tin cá nhân</CardTitle>
          </CardHeader>
          <CardContent className="mt-4">
            <div className="flex flex-col gap-4">
              <Input label="Họ và tên *" placeholder="Nguyễn Văn An" required />
              <Input label="Email *" type="email" placeholder="email@heyroom.vn" required />
              <Input label="Số điện thoại" placeholder="0901234567" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Quyền truy cập</CardTitle>
          </CardHeader>
          <CardContent className="mt-4">
            <div className="flex flex-col gap-4">
              <Select
                label="Role *"
                options={[
                  { value: "admin", label: "Admin — Quản lý toàn bộ" },
                  { value: "staff", label: "Nhân viên — Vận hành cơ bản" },
                  { value: "technical", label: "Kỹ thuật — Xử lý sự cố" },
                  { value: "finance", label: "Tài chính — Quản lý hóa đơn" },
                ]}
                required
              />
              <Input
                label="Mật khẩu tạm *"
                type="password"
                placeholder="Tối thiểu 8 ký tự"
                required
              />
              <Input
                label="Xác nhận mật khẩu *"
                type="password"
                placeholder="Nhập lại mật khẩu"
                required
              />
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="force-change"
                  defaultChecked
                  className="h-4 w-4 rounded"
                />
                <label htmlFor="force-change" className="text-sm text-gray-700">
                  Yêu cầu đổi mật khẩu khi đăng nhập lần đầu
                </label>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
