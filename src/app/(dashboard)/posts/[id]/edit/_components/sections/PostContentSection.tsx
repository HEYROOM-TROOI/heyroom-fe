"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { PostContentSectionProps } from "../../../../_types";

export function PostContentSection({
  title,
  content,
  onTitleChange,
  onContentChange,
}: PostContentSectionProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Nội dung bài đăng</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col gap-4">
          <Input
            label="Tiêu đề *"
            placeholder="Nhập tiêu đề bài đăng..."
            value={title || ""}
            onChange={(e) => onTitleChange(e.target.value)}
          />
          <Textarea
            label="Nội dung *"
            placeholder="Nhập nội dung bài đăng..."
            rows={12}
            value={content || ""}
            onChange={(e) => onContentChange(e.target.value)}
          />
        </div>
      </CardContent>
    </Card>
  );
}
