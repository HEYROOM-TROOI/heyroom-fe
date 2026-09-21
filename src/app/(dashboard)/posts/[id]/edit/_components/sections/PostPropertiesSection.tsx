"use client";

import { Globe, Lock, Star } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { PostPropertiesSectionProps } from "../../../../_types";

export function PostPropertiesSection({
  visibility,
  isFeatured,
  onVisibilityChange,
  onFeaturedChange,
}: PostPropertiesSectionProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Tính chất bài đăng</CardTitle>
      </CardHeader>

      <CardContent>
        <div className="flex flex-col gap-4">
          {/* Visibility Toggle */}
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-gray-700">Quyền truy cập</label>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => onVisibilityChange("public")}
                className={`flex flex-1 items-center gap-2 rounded-lg border-2 px-3 py-2 transition-colors ${
                  visibility === "public"
                    ? "border-blue-500 bg-blue-50 text-blue-700"
                    : "border-gray-200 bg-white text-gray-700 hover:border-gray-300"
                }`}
              >
                <Globe className="h-4 w-4" />
                <span className="text-sm font-medium">Công khai</span>
              </button>

              <button
                type="button"
                onClick={() => onVisibilityChange("private")}
                className={`flex flex-1 items-center gap-2 rounded-lg border-2 px-3 py-2 transition-colors ${
                  visibility === "private"
                    ? "border-blue-500 bg-blue-50 text-blue-700"
                    : "border-gray-200 bg-white text-gray-700 hover:border-gray-300"
                }`}
              >
                <Lock className="h-4 w-4" />
                <span className="text-sm font-medium">Riêng tư</span>
              </button>
            </div>

            <p className="text-xs text-gray-500">
              {visibility === "public"
                ? "Ai cũng có thể xem bài đăng này"
                : "Chỉ người đã đăng nhập mới xem được"}
            </p>
          </div>

          {/* Featured Status Checkbox */}
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="featured"
              checked={isFeatured}
              onChange={(event) => onFeaturedChange(event.target.checked)}
              className="h-4 w-4 cursor-pointer rounded"
            />

            <label
              htmlFor="featured"
              className="flex cursor-pointer items-center gap-2 text-sm text-gray-700 select-none"
            >
              <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
              Nổi bật, đẩy lên đầu
            </label>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
