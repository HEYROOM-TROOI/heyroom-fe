"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "@/i18n/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { ImageUp, Loader2, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/lib/utils/toast";
import { useCreatePostDraft, useSubmitMyPost, useUpdateMyPost } from "@/api/endpoints/posts";
import { useUploadMultipleFiles } from "@/api/endpoints/files";
import { CATEGORY_VALUES, type EditorialCategory, type PostFormValues } from "../_types";

const EMPTY_FORM: PostFormValues = {
  title: "",
  editorial_category: "RENTAL_SKILL",
  locale: "vi",
  excerpt: "",
  content: "",
  author_display_name: "",
  seo_title: "",
  seo_description: "",
  cover_file_id: null,
};

function formFromRow(row: Record<string, unknown>): PostFormValues {
  return {
    title: String(row.title ?? ""),
    editorial_category: (row.editorial_category as EditorialCategory) ?? "RENTAL_SKILL",
    locale: (row.locale as "vi" | "en") ?? "vi",
    excerpt: (row.excerpt as string | null) ?? "",
    content: String(row.content ?? ""),
    author_display_name: (row.author_display_name as string | null) ?? "",
    seo_title: (row.seo_title as string | null) ?? "",
    seo_description: (row.seo_description as string | null) ?? "",
    cover_file_id: (row.cover as { file_id?: string } | null)?.file_id ?? null,
  };
}

export interface PostEditorFormProps {
  mode: "create" | "edit";
  postId?: string;
  initialRow?: Record<string, unknown> | null;
  /** PUBLISHED edits become revisions instead of changing the live version. */
  isPublished?: boolean;
  slug?: string | null;
  pendingRevision?: boolean;
}

export function PostEditorForm({
  mode,
  postId,
  initialRow,
  isPublished = false,
  slug = null,
  pendingRevision = false,
}: PostEditorFormProps) {
  const t = useTranslations("content.posts");
  const queryClient = useQueryClient();
  const router = useRouter();
  const [values, setValues] = useState<PostFormValues>(
    mode === "edit" && initialRow ? formFromRow(initialRow) : EMPTY_FORM,
  );
  const [coverUploading, setCoverUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const createMutation = useCreatePostDraft();
  const updateMutation = useUpdateMyPost();
  const submitMutation = useSubmitMyPost();
  const uploadMutation = useUploadMultipleFiles();

  const saving = createMutation.isPending || updateMutation.isPending;
  const busy = saving || submitMutation.isPending;

  const set = <K extends keyof PostFormValues>(key: K, value: PostFormValues[K]) =>
    setValues((current) => ({ ...current, [key]: value }));

  const buildBody = () => ({
    title: values.title.trim(),
    content: values.content,
    editorial_category: values.editorial_category,
    locale: values.locale,
    excerpt: values.excerpt.trim() || null,
    author_display_name: values.author_display_name.trim() || null,
    seo_title: values.seo_title.trim() || null,
    seo_description: values.seo_description.trim() || null,
    cover_file_id: values.cover_file_id ?? undefined,
  });

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ["posts"] });
  };

  const handleCoverPick = async (file: File | undefined) => {
    if (!file) return;
    setCoverUploading(true);
    try {
      const result = await uploadMutation.mutateAsync({
        data: { files: [file], title: values.title.trim() || file.name },
      });
      const uploaded = (result as unknown as { data?: Array<{ id?: string }> }).data?.[0];
      if (uploaded?.id) {
        set("cover_file_id", uploaded.id);
        toast.success(t("form.cover"));
      } else {
        toast.error(t("form.coverHint"));
      }
    } catch {
      toast.error(t("form.coverHint"));
    } finally {
      setCoverUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleSave = async (andSubmit: boolean): Promise<boolean> => {
    if (!values.title.trim() || !values.content.trim()) {
      toast.error(t("form.titlePlaceholder"));
      return false;
    }
    try {
      let savedId = postId;
      if (mode === "create") {
        const created = await createMutation.mutateAsync({ data: buildBody() });
        const createdData = (created as unknown as { data?: { id?: string } }).data;
        savedId = createdData?.id;
        toast.success(t("actions.createSuccess"));
      } else if (savedId) {
        await updateMutation.mutateAsync({ id: savedId, data: buildBody() });
        toast.success(t("actions.updateSuccess"));
      }
      invalidate();
      if (andSubmit && savedId) {
        await submitMutation.mutateAsync({ id: savedId });
        toast.success(t("actions.submitSuccess"));
        invalidate();
        if (mode === "create") router.push("/posts");
      }
      return true;
    } catch {
      return false;
    }
  };

  const coverPreviewUrl = values.cover_file_id
    ? `${process.env.NEXT_PUBLIC_API_URL ?? ""}/api/v1/files/${values.cover_file_id}/content`
    : null;

  return (
    <div className="flex flex-col gap-6">
      {isPublished && (
        <p className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          {t("form.revisionNotice")}
        </p>
      )}
      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <Card>
          <CardContent className="flex flex-col gap-5">
            <div className="flex flex-col gap-2">
              <label htmlFor="post-title">{t("form.title")} *</label>
              <Input
                id="post-title"
                value={values.title}
                onChange={(event) => set("title", event.target.value)}
                placeholder={t("form.titlePlaceholder")}
                maxLength={255}
                required
              />
            </div>
            <div className="flex flex-col gap-2">
              <label htmlFor="post-content">{t("form.content")} *</label>
              <Textarea
                id="post-content"
                value={values.content}
                onChange={(event) => set("content", event.target.value)}
                placeholder={t("form.contentPlaceholder")}
                rows={16}
                required
              />
            </div>
            <div className="flex flex-col gap-2">
              <label htmlFor="post-excerpt">{t("form.excerpt")}</label>
              <Textarea
                id="post-excerpt"
                value={values.excerpt}
                onChange={(event) => set("excerpt", event.target.value)}
                placeholder={t("form.excerptPlaceholder")}
                rows={2}
                maxLength={600}
              />
            </div>
          </CardContent>
        </Card>

        <div className="flex flex-col gap-6">
          <Card>
            <CardContent className="flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <label htmlFor="post-category">{t("form.category")} *</label>
                <Select
                  value={values.editorial_category}
                  onChange={(event) =>
                    set("editorial_category", event.target.value as EditorialCategory)
                  }
                  options={CATEGORY_VALUES.map((value) => ({
                    value,
                    label: t(`category.${value}`),
                  }))}
                />
              </div>
              <div className="flex flex-col gap-2">
                <label htmlFor="post-locale">{t("form.locale")}</label>
                <Select
                  value={values.locale}
                  onChange={(event) => set("locale", event.target.value as "vi" | "en")}
                  options={[
                    { value: "vi", label: t("form.locale_vi") },
                    { value: "en", label: t("form.locale_en") },
                  ]}
                />
              </div>
              <div className="flex flex-col gap-2">
                <label htmlFor="post-display-name">{t("form.authorDisplayName")}</label>
                <Input
                  id="post-display-name"
                  value={values.author_display_name}
                  onChange={(event) => set("author_display_name", event.target.value)}
                  placeholder={t("form.authorDisplayNamePlaceholder")}
                  maxLength={120}
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="flex flex-col gap-3">
              <span className="text-sm font-medium text-gray-700">{t("form.cover")}</span>
              {coverPreviewUrl ? (
                <div className="relative aspect-video overflow-hidden rounded-xl bg-gray-100">
                  <Image
                    src={coverPreviewUrl}
                    alt={values.title || t("form.cover")}
                    fill
                    unoptimized
                    sizes="400px"
                    className="object-cover"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => set("cover_file_id", null)}
                    className="absolute top-2 right-2 bg-white/90"
                  >
                    <Trash2 className="size-4" /> {t("form.coverRemove")}
                  </Button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={coverUploading}
                  className="flex aspect-video w-full flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-gray-300 text-sm text-gray-500 transition hover:border-blue-500 hover:text-blue-700 disabled:opacity-60"
                >
                  {coverUploading ? (
                    <>
                      <Loader2 className="size-5 animate-spin" /> {t("form.coverUploading")}
                    </>
                  ) : (
                    <>
                      <ImageUp className="size-5" /> {t("form.cover")}
                    </>
                  )}
                </button>
              )}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                className="hidden"
                onChange={(event) => void handleCoverPick(event.target.files?.[0])}
              />
              <p className="text-xs text-gray-500">{t("form.coverHint")}</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <label htmlFor="post-seo-title">{t("form.seoTitle")}</label>
                <Input
                  id="post-seo-title"
                  value={values.seo_title}
                  onChange={(event) => set("seo_title", event.target.value)}
                  maxLength={255}
                />
              </div>
              <div className="flex flex-col gap-2">
                <label htmlFor="post-seo-description">{t("form.seoDescription")}</label>
                <Textarea
                  id="post-seo-description"
                  value={values.seo_description}
                  onChange={(event) => set("seo_description", event.target.value)}
                  rows={3}
                  maxLength={500}
                />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Button
          type="button"
          disabled={busy || coverUploading}
          onClick={() => void handleSave(false)}
          variant="outline"
        >
          {saving
            ? t("form.saving")
            : mode === "create"
              ? t("form.saveDraft")
              : t("form.saveChanges")}
        </Button>
        <Button
          type="button"
          disabled={busy || coverUploading}
          onClick={() => void handleSave(true)}
        >
          {busy ? t("form.saving") : t("form.submitForReview")}
        </Button>
        {slug && isPublished && (
          <a
            href={`/vi/blog/${slug}`}
            target="_blank"
            rel="noreferrer"
            className="text-sm text-blue-700 hover:underline"
          >
            {t("form.publishedViewSlug")}
          </a>
        )}
        {isPublished && pendingRevision && (
          <span className="text-xs text-amber-700">{t("review.pendingRevisionTitle")}</span>
        )}
      </div>
    </div>
  );
}
