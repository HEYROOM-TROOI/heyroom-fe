"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { SystemConfig } from "@/api/models";

interface BrandingSettingsProps {
  brandConfig?: SystemConfig;
  isLoading: boolean;
}

export function BrandingSettings({ brandConfig, isLoading }: BrandingSettingsProps) {
  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Thuong hieu</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-[var(--primary)] border-t-transparent" />
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Thuong hieu</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-gray-500">
          Cấu hình logo, màu sắc và thông tin thương hiệu
        </p>
      </CardContent>
    </Card>
  );
}
