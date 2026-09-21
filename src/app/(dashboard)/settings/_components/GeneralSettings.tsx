"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { SystemConfig } from "@/api/models";

interface GeneralSettingsProps {
  generalConfig?: SystemConfig;
  isLoading: boolean;
}

export function GeneralSettings({ generalConfig, isLoading }: GeneralSettingsProps) {
  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Thong tin chung</CardTitle>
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
        <CardTitle>Thong tin chung</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-gray-500">Cac thiet lap chung cho he thong</p>
      </CardContent>
    </Card>
  );
}
