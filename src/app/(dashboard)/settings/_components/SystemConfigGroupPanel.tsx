"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { SystemConfig } from "@/api/models";

interface SystemConfigGroupPanelProps {
  title: string;
  description: string;
  configs: SystemConfig[];
  isLoading: boolean;
  isError: boolean;
}

const dateFormatter = new Intl.DateTimeFormat("vi-VN", {
  dateStyle: "medium",
  timeStyle: "short",
});

export function SystemConfigGroupPanel({
  title,
  description,
  configs,
  isLoading,
  isError,
}: SystemConfigGroupPanelProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <p className="text-muted-foreground text-sm">{description}</p>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-3" aria-label="Đang tải cấu hình">
            <div className="bg-muted h-14 animate-pulse rounded-md" />
            <div className="bg-muted h-14 animate-pulse rounded-md" />
          </div>
        ) : isError ? (
          <p className="text-destructive text-sm" role="alert">
            Không tải được danh sách cấu hình. Hãy thử tải lại trang.
          </p>
        ) : configs.length === 0 ? (
          <div className="text-muted-foreground rounded-md border border-dashed p-5 text-sm">
            Chưa có bản ghi cấu hình trong nhóm này. Các trường cấu hình sẽ được mở khi backend
            có schema và quy tắc áp dụng tương ứng.
          </div>
        ) : (
          <ul className="divide-y rounded-md border">
            {configs.map((config) => (
              <li
                key={config.id}
                className="flex flex-col gap-2 p-4 sm:flex-row sm:items-start sm:justify-between"
              >
                <div className="min-w-0">
                  <p className="font-medium break-all">{config.config_key}</p>
                  <p className="text-muted-foreground mt-1 text-sm">
                    {config.description || "Chưa có mô tả"}
                  </p>
                  <p className="text-muted-foreground mt-2 text-xs">
                    Cập nhật: {dateFormatter.format(new Date(config.updated_at))}
                  </p>
                </div>
                <span
                  className={`w-fit shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ${
                    config.is_active
                      ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
                      : "bg-muted text-muted-foreground"
                  }`}
                >
                  {config.is_active ? "Đang bật" : "Đang tắt"}
                </span>
              </li>
            ))}
          </ul>
        )}
        {configs.length > 0 && !isLoading && !isError ? (
          <p className="text-muted-foreground mt-3 text-xs">
            Giá trị cấu hình được ẩn tại đây. Màn hình hiện chỉ kiểm kê trạng thái; chưa có
            biểu mẫu chỉnh sửa theo schema nghiệp vụ.
          </p>
        ) : null}
      </CardContent>
    </Card>
  );
}
