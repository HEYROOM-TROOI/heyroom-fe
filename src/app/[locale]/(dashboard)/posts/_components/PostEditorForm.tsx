"use client";

import { useRef, useState } from "react";
import { Controller, useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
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
import { postFormSchema, type PostFormSchemaValues } from "@/lib/validations/post-editor";
import { CATEGORY_VALUES, type EditorialCategory } from "../_types";

const EMPTY_FORM: PostFormSchemaValues = {
  title: "",
  editorial_category: "RENTAL_SKILL",
  locale: "vi",
  excerpt: "",
  content: "",
  author_display_name: "",
  seo_title: "",
  seo_description: "",
  cover_file_id: null,
  cover_alt_text: "",
  cover_caption: "",
  cover_source_url: "",
  cover_credit: "",
  cover_license_info: "",
  body_images: [],
};

function formFromRow(row: Record<string, unknown>): PostFormSchemaValues {
  const workingSet = Array.isArray(row.body_images)
    ? (row.body_images as Array<Record<string, unknown>>)
    : [];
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
    cover_alt_text: (row.cover_alt_text as string | null) ?? "",
    cover_caption: (row.cover_caption as string | null) ?? "",
    cover_source_url: (row.cover_source_url as string | null) ?? "",
    cover_credit: (row.cover_credit as string | null) ?? "",
    cover_license_info: (row.cover_license_info as string | null) ?? "",
    body_images: workingSet.map((image) => ({
      file_id: String(image.file_id ?? ""),
      alt_text: String(image.alt_text ?? ""),
      caption: (image.caption as string | null) ?? "",
      source_url: (image.source_url as string | null) ?? "",
      credit: (image.credit as string | null) ?? "",
      license_info: (image.license_info as string | null) ?? "",
    })),
  };
}

/** Marker line that places a body image inside the content. */
function markerLine(fileId: string): string {
  return `[image:${fileId.toLowerCase()}]`;
}

/** Strip every marker line of a file from the content (used when removing it). */
function stripMarkerLines(content: string, fileId: string): string {
  const marker = markerLine(fileId);
  return content
    .split("\n")
    .filter((line) => line.trim().toLowerCase() !== marker)
    .join("\n");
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
  const [coverUploading, setCoverUploading] = useState(false);
  const [bodyUploading, setBodyUploading] = useState(false);
  const coverInputRef = useRef<HTMLInputElement>(null);
  const bodyInputRef = useRef<HTMLInputElement>(null);

  const createMutation = useCreatePostDraft();
  const updateMutation = useUpdateMyPost();
  const submitMutation = useSubmitMyPost();
  const uploadMutation = useUploadMultipleFiles();

  const {
    register,
    control,
    handleSubmit,
    getValues,
    setValue,
    watch,
    formState: { errors },
  } = useForm<PostFormSchemaValues>({
    resolver: zodResolver(postFormSchema),
    defaultValues: mode === "edit" && initialRow ? formFromRow(initialRow) : EMPTY_FORM,
    mode: "onSubmit",
  });
  const { fields, append, remove } = useFieldArray({ control, name: "body_images" });
  const coverFileId = watch("cover_file_id");
  const contentValue = watch("content");

  const saving = createMutation.isPending || updateMutation.isPending;
  const busy = saving || submitMutation.isPending;

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ["posts"] });
  };

  const buildBody = (values: PostFormSchemaValues) => ({
    title: values.title.trim(),
    content: values.content,
    editorial_category: values.editorial_category,
    locale: values.locale,
    excerpt: values.excerpt.trim() || null,
    author_display_name: values.author_display_name.trim() || null,
    seo_title: values.seo_title.trim() || null,
    seo_description: values.seo_description.trim() || null,
    cover_file_id: values.cover_file_id,
    cover_alt_text: values.cover_alt_text.trim() || null,
    cover_caption: values.cover_caption.trim() || null,
    cover_source_url: values.cover_source_url.trim() || null,
    cover_credit: values.cover_credit.trim() || null,
    cover_license_info: values.cover_license_info.trim() || null,
    body_images: values.body_images.map((image) => ({
      file_id: image.file_id,
      alt_text: image.alt_text.trim(),
      caption: image.caption.trim() || null,
      source_url: image.source_url.trim() || null,
      credit: image.credit.trim() || null,
      license_info: image.license_info.trim() || null,
    })),
  });

  const handleCoverPick = async (file: File | undefined) => {
    if (!file) return;
    setCoverUploading(true);
    try {
      const result = await uploadMutation.mutateAsync({
        data: { files: [file], title: getValues("title").trim() || file.name },
      });
      const uploaded = (result as unknown as { data?: Array<{ id?: string }> }).data?.[0];
      if (uploaded?.id) {
        setValue("cover_file_id", uploaded.id, { shouldValidate: true });
        toast.success(t("form.cover"));
      } else {
        toast.error(t("form.coverHint"));
      }
    } catch {
      toast.error(t("form.coverHint"));
    } finally {
      setCoverUploading(false);
      if (coverInputRef.current) coverInputRef.current.value = "";
    }
  };

  const handleBodyPick = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const remaining = 2 - fields.length;
    if (remaining <= 0) {
      toast.error(t("form.maxImages"));
      return;
    }
    const picked = Array.from(files).slice(0, remaining);
    setBodyUploading(true);
    try {
      const result = await uploadMutation.mutateAsync({
        data: { files: picked, title: getValues("title").trim() || picked[0]!.name },
      });
      const uploaded = (result as unknown as { data?: Array<{ id?: string }> }).data ?? [];
      for (const file of uploaded) {
        if (!file?.id) continue;
        append({
          file_id: file.id,
          alt_text: "",
          caption: "",
          source_url: "",
          credit: "",
          license_info: "",
        });
        const current = getValues("content");
        const marker = markerLine(file.id);
        if (!current.toLowerCase().includes(marker.toLowerCase())) {
          const base = current.trimEnd();
          setValue("content", base ? `${base}\n\n${marker}\n` : `${marker}\n`, {
            shouldValidate: true,
          });
        }
      }
      toast.success(t("form.bodyImageAdded"));
    } catch {
      toast.error(t("form.coverHint"));
    } finally {
      setBodyUploading(false);
      if (bodyInputRef.current) bodyInputRef.current.value = "";
    }
  };

  const removeBodyImage = (index: number) => {
    const fileId = fields[index]?.id ? getValues(`body_images.${index}.file_id`) : null;
    remove(index);
    if (fileId) {
      setValue("content", stripMarkerLines(getValues("content"), fileId), {
        shouldValidate: true,
      });
    }
  };

  const reinsertMarker = (fileId: string) => {
    const current = getValues("content");
    const marker = markerLine(fileId);
    if (current.toLowerCase().includes(marker.toLowerCase())) {
      toast.info(t("form.markerAlreadyPlaced"));
      return;
    }
    const base = current.trimEnd();
    setValue("content", base ? `${base}\n\n${marker}\n` : `${marker}\n`, {
      shouldValidate: true,
    });
  };

  // handleSubmit resolves to void; the saved id travels through this closure
  // so "save & submit" can chain the submit call after a successful save.
  let lastSavedId: string | null = null;
  const runFormSubmit = handleSubmit(
    async (values) => {
      try {
        let savedId = postId ?? null;
        if (mode === "create") {
          const created = await createMutation.mutateAsync({ data: buildBody(values) });
          const createdData = (created as unknown as { data?: { id?: string } }).data;
          savedId = createdData?.id ?? null;
          toast.success(t("actions.createSuccess"));
        } else if (savedId) {
          await updateMutation.mutateAsync({ id: savedId, data: buildBody(values) });
          toast.success(t("actions.updateSuccess"));
        }
        lastSavedId = savedId;
        invalidate();
      } catch {
        lastSavedId = null;
      }
    },
    (fieldErrors) => {
      const first = Object.values(fieldErrors)[0];
      const message =
        (first as { message?: string } | undefined)?.message ?? t("form.coverHint");
      toast.error(String(message));
      lastSavedId = null;
    },
  );

  const handleSave = async (andSubmit: boolean): Promise<boolean> => {
    lastSavedId = null;
    await runFormSubmit();
    const savedId = lastSavedId;
    if (!savedId) return false;
    if (andSubmit) {
      try {
        await submitMutation.mutateAsync({ id: savedId });
        toast.success(t("actions.submitSuccess"));
        invalidate();
        if (mode === "create") router.push("/posts");
      } catch {
        return false;
      }
    }
    return true;
  };

  const coverPreviewUrl = coverFileId
    ? `${process.env.NEXT_PUBLIC_API_URL ?? ""}/api/v1/files/${coverFileId}/content`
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
                {...register("title")}
                placeholder={t("form.titlePlaceholder")}
                maxLength={255}
                required
              />
              {errors.title && <p className="text-sm text-red-600">{errors.title.message}</p>}
            </div>
            <div className="flex flex-col gap-2">
              <label htmlFor="post-content">{t("form.content")} *</label>
              <Textarea
                id="post-content"
                {...register("content")}
                placeholder={t("form.contentPlaceholder")}
                rows={16}
                required
              />
              <p className="text-xs text-gray-500">{t("form.markerHint")}</p>
              {errors.content && (
                <p className="text-sm text-red-600">{errors.content.message}</p>
              )}
            </div>
            <div className="flex flex-col gap-2">
              <label htmlFor="post-excerpt">{t("form.excerpt")}</label>
              <Textarea
                id="post-excerpt"
                {...register("excerpt")}
                placeholder={t("form.excerptPlaceholder")}
                rows={2}
                maxLength={600}
              />
              {errors.excerpt && (
                <p className="text-sm text-red-600">{errors.excerpt.message}</p>
              )}
            </div>

            <div className="flex flex-col gap-3 rounded-xl border border-[#e8e2d8] bg-[#faf8f4] p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700">
                  {t("form.bodyImages")} ({fields.length}/2)
                </span>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => bodyInputRef.current?.click()}
                  disabled={bodyUploading || fields.length >= 2}
                >
                  {bodyUploading ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <ImageUp className="size-4" />
                  )}
                  {t("form.addBodyImage")}
                </Button>
              </div>
              <p className="text-xs text-gray-500">{t("form.bodyImagesHint")}</p>
              <input
                ref={bodyInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                className="hidden"
                onChange={(event) => void handleBodyPick(event.target.files ?? null)}
              />
              {fields.map((field, index) => {
                const fileId = watch(`body_images.${index}.file_id`);
                return (
                  <div
                    key={field.id}
                    className="flex flex-col gap-3 rounded-lg border border-[#e8e2d8] bg-white p-3"
                  >
                    <div className="flex items-start gap-3 max-sm:flex-wrap">
                      <div className="relative size-20 shrink-0 overflow-hidden rounded-md bg-gray-100">
                        {fileId && (
                          <Image
                            src={`${process.env.NEXT_PUBLIC_API_URL ?? ""}/api/v1/files/${fileId}/content`}
                            alt={
                              watch(`body_images.${index}.alt_text`) || t("form.bodyImageAlt")
                            }
                            fill
                            unoptimized
                            sizes="80px"
                            className="object-cover"
                          />
                        )}
                      </div>
                      <div className="flex flex-1 flex-col gap-2 max-sm:order-last max-sm:basis-full">
                        <Input
                          {...register(`body_images.${index}.alt_text` as const)}
                          placeholder={t("form.altPlaceholder")}
                          maxLength={300}
                        />
                        {errors.body_images?.[index]?.alt_text && (
                          <p className="text-sm text-red-600">
                            {errors.body_images[index]?.alt_text?.message}
                          </p>
                        )}
                        <Input
                          {...register(`body_images.${index}.caption` as const)}
                          placeholder={t("form.captionPlaceholder")}
                          maxLength={500}
                        />
                        <div className="grid gap-2 sm:grid-cols-2">
                          <Input
                            {...register(`body_images.${index}.source_url` as const)}
                            placeholder={t("form.sourcePlaceholder")}
                            maxLength={1000}
                          />
                          <Input
                            {...register(`body_images.${index}.credit` as const)}
                            placeholder={t("form.creditPlaceholder")}
                            maxLength={200}
                          />
                        </div>
                        <Input
                          {...register(`body_images.${index}.license_info` as const)}
                          placeholder={t("form.licensePlaceholder")}
                          maxLength={300}
                        />
                      </div>
                      <div className="flex flex-col gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => reinsertMarker(fileId)}
                        >
                          {t("form.insertMarker")}
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => removeBodyImage(index)}
                          className="text-red-600"
                        >
                          <Trash2 className="size-4" /> {t("form.coverRemove")}
                        </Button>
                      </div>
                    </div>
                  </div>
                );
              })}
              {errors.body_images && typeof errors.body_images.message === "string" && (
                <p className="text-sm text-red-600">{errors.body_images.message}</p>
              )}
            </div>
          </CardContent>
        </Card>

        <div className="flex flex-col gap-6">
          <Card>
            <CardContent className="flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <label htmlFor="post-category">{t("form.category")} *</label>
                <Controller
                  control={control}
                  name="editorial_category"
                  render={({ field }) => (
                    <Select
                      value={field.value}
                      onChange={(event) =>
                        field.onChange(event.target.value as EditorialCategory)
                      }
                      options={CATEGORY_VALUES.map((value) => ({
                        value,
                        label: t(`category.${value}`),
                      }))}
                    />
                  )}
                />
              </div>
              <div className="flex flex-col gap-2">
                <label htmlFor="post-locale">{t("form.locale")}</label>
                <Controller
                  control={control}
                  name="locale"
                  render={({ field }) => (
                    <Select
                      value={field.value}
                      onChange={(event) => field.onChange(event.target.value as "vi" | "en")}
                      options={[
                        { value: "vi", label: t("form.locale_vi") },
                        { value: "en", label: t("form.locale_en") },
                      ]}
                    />
                  )}
                />
              </div>
              <div className="flex flex-col gap-2">
                <label htmlFor="post-display-name">{t("form.authorDisplayName")}</label>
                <Input
                  id="post-display-name"
                  {...register("author_display_name")}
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
                    alt={watch("cover_alt_text") || t("form.cover")}
                    fill
                    unoptimized
                    sizes="400px"
                    className="object-cover"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setValue("cover_file_id", null, { shouldValidate: true })}
                    className="absolute top-2 right-2 bg-white/90"
                  >
                    <Trash2 className="size-4" /> {t("form.coverRemove")}
                  </Button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => coverInputRef.current?.click()}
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
                ref={coverInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={(event) => void handleCoverPick(event.target.files?.[0])}
              />
              <p className="text-xs text-gray-500">{t("form.coverHint")}</p>
              <Input
                {...register("cover_alt_text")}
                placeholder={t("form.coverAltPlaceholder")}
                maxLength={300}
              />
              {errors.cover_alt_text && (
                <p className="text-sm text-red-600">{errors.cover_alt_text.message}</p>
              )}
              <Input
                {...register("cover_caption")}
                placeholder={t("form.coverCaptionPlaceholder")}
                maxLength={500}
              />
              <Input
                {...register("cover_source_url")}
                placeholder={t("form.sourcePlaceholder")}
                maxLength={1000}
              />
              {errors.cover_source_url && (
                <p className="text-sm text-red-600">{errors.cover_source_url.message}</p>
              )}
              <Input
                {...register("cover_credit")}
                placeholder={t("form.creditPlaceholder")}
                maxLength={200}
              />
              <Input
                {...register("cover_license_info")}
                placeholder={t("form.licensePlaceholder")}
                maxLength={300}
              />
            </CardContent>
          </Card>

          <Card>
            <CardContent className="flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <label htmlFor="post-seo-title">{t("form.seoTitle")}</label>
                <Input id="post-seo-title" {...register("seo_title")} maxLength={255} />
              </div>
              <div className="flex flex-col gap-2">
                <label htmlFor="post-seo-description">{t("form.seoDescription")}</label>
                <Textarea
                  id="post-seo-description"
                  {...register("seo_description")}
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
