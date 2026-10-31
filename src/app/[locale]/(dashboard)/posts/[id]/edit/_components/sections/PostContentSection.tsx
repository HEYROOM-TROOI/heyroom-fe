"use client";

import { useTranslations } from "next-intl";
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
  const t = useTranslations("content");
  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("posts.form.contentSectionTitle")}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col gap-4">
          <Input
            label={t("posts.form.titleLabel")}
            placeholder={t("posts.form.titlePlaceholder")}
            value={title || ""}
            onChange={(e) => onTitleChange(e.target.value)}
          />
          <Textarea
            label={t("posts.form.contentLabel")}
            placeholder={t("posts.form.contentPlaceholder")}
            rows={12}
            value={content || ""}
            onChange={(e) => onContentChange(e.target.value)}
          />
        </div>
      </CardContent>
    </Card>
  );
}
