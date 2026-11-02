"use client";

import { useTranslations } from "next-intl";
import { PageHeader } from "@/components/layout/page-header";
import { PostEditorForm } from "../_components/PostEditorForm";

export default function PostCreatePage() {
  const t = useTranslations("content.posts");
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={t("form.newTitle")} description={t("list.description")} />
      <PostEditorForm mode="create" />
    </div>
  );
}
