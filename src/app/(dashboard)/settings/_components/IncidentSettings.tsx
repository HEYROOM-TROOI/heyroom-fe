"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { SystemConfig } from "@/api/models";

interface IncidentSettingsProps {
  incidentConfig?: SystemConfig;
  isLoading: boolean;
}

export function IncidentSettings({ incidentConfig, isLoading }: IncidentSettingsProps) {
  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Xu ly su cu</CardTitle>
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
        <CardTitle>Xu ly su cu</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-gray-500">Cấu hình xử lý sự cố và thông báo</p>
      </CardContent>
    </Card>
  );
}
