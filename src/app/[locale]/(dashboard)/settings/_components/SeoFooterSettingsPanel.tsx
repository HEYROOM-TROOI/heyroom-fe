"use client";

import { useEffect, useRef, useState } from "react";
import { Controller, useForm, type Path } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { useLocale, useTranslations } from "next-intl";
import Image from "next/image";
import { Download, ImageUp, Loader2, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Spinner } from "@/components/ui/spinner";
import { SnippetPreview } from "@/components/seo/SnippetPreview";
import { CharCounter } from "@/components/seo/CharCounter";
import { toast } from "@/lib/utils/toast";
import { parseApiError } from "@/lib/utils/api-error";
import {
  getGetSeoFooterSettingsQueryKey,
  useGetSeoFooterSettings,
  useUpdateSeoFooterSettings,
} from "@/api/endpoints/site-settings";
import { useUploadMultipleFiles } from "@/api/endpoints/files";
import {
  seoFooterFormSchema,
  toApiBody,
  toFormValues,
  type SeoFooterFormValues,
} from "@/lib/validations/seo-footer-settings";
import baseConfig from "@/lib/configs/base";
import siteUrl from "@/lib/configs/site-url";

type EditLocale = "vi" | "en";
const FORM_ROOTS = ["meta", "open_graph", "public_footer", "dashboard_footer"];

export function SeoFooterSettingsPanel() {
  const t = useTranslations("content");
  const locale = useLocale() as EditLocale;
  const queryClient = useQueryClient();
  const [editLocale, setEditLocale] = useState<EditLocale>("vi");
  const [ogUploading, setOgUploading] = useState(false);
  const ogInputRef = useRef<HTMLInputElement>(null);
  const updatedAtRef = useRef<string | null>(null);
  const serverImageIdRef = useRef<string | null>(null);

  const settingsQuery = useGetSeoFooterSettings();
  const updateMutation = useUpdateSeoFooterSettings();
  const uploadMutation = useUploadMultipleFiles();

  const {
    register,
    control,
    handleSubmit,
    reset,
    watch,
    setValue,
    setError,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm<SeoFooterFormValues>({ resolver: zodResolver(seoFooterFormSchema) });

  const serverValue = settingsQuery.data?.data?.value;
  useEffect(() => {
    if (!serverValue) return;
    updatedAtRef.current = settingsQuery.data?.data?.updated_at ?? null;
    serverImageIdRef.current = serverValue.open_graph.image_file_id ?? null;
    reset(toFormValues(serverValue));
    // Keep reset tied to the fetched row only; stale-closure values are
    // re-read inside so live user input isn't clobbered by re-renders.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [serverValue, reset]);

  const KNOWN_ERROR_CODES = new Set([
    "tooLong",
    "verification",
    "https",
    "template",
    "keywordCount",
    "keywordLength",
    "required",
    "invalid",
  ]);
  // Zod messages are i18n codes; API-mapped setError messages are localized text.
  const err = (node: { message?: string } | undefined) => {
    const message = node?.message;
    if (!message) return null;
    return KNOWN_ERROR_CODES.has(message) ? t(`settings.seo.errors.${message}`) : message;
  };
  const loc = (base: string, lang: EditLocale) =>
    `${base}.${lang}` as Path<SeoFooterFormValues>;
  const fieldError = (node: unknown) => (node as { message?: string } | undefined)?.message;

  const title = watch("meta.title") ?? { vi: "", en: "" };
  const description = watch("meta.description") ?? { vi: "", en: "" };
  const ogTitle = watch("open_graph.title") ?? { vi: "", en: "" };
  const ogDescription = watch("open_graph.description") ?? { vi: "", en: "" };
  const allowIndexing = watch("meta.allow_indexing") ?? true;
  const ogImageFileId = watch("open_graph.image_file_id");
  const showSocial = watch("public_footer.show_social") ?? false;

  const ogPreviewUrl = ogImageFileId
    ? ogImageFileId === serverImageIdRef.current
      ? `${baseConfig.backendDomain}/api/v1/public/site-settings/og-image`
      : `${baseConfig.backendDomain}/api/v1/files/${ogImageFileId}/content`
    : null;

  const onSubmit = handleSubmit(async (values) => {
    if (!updatedAtRef.current) return;
    try {
      const response = await updateMutation.mutateAsync({
        data: toApiBody(values, updatedAtRef.current),
      });
      const data = response.data;
      updatedAtRef.current = data?.updated_at ?? updatedAtRef.current;
      if (data?.value) {
        serverImageIdRef.current = data.value.open_graph.image_file_id ?? null;
        reset(toFormValues(data.value));
      }
      toast.success(t("settings.seo.toasts.saved"));
      await queryClient.invalidateQueries({ queryKey: getGetSeoFooterSettingsQueryKey() });
    } catch (error) {
      const parsed = parseApiError(error, locale);
      if (parsed.status === 409) {
        toast.error(t("settings.seo.toasts.conflict"));
        const refreshed = await settingsQuery.refetch();
        const fresh = refreshed.data?.data;
        if (fresh?.value) {
          updatedAtRef.current = fresh.updated_at;
          serverImageIdRef.current = fresh.value.open_graph.image_file_id ?? null;
          reset(toFormValues(fresh.value));
        }
        return;
      }
      const apiErrors = parsed.raw?.errors ?? [];
      let mapped = false;
      for (const apiError of apiErrors) {
        const root = apiError.field.split(".")[0];
        if (FORM_ROOTS.includes(root)) {
          setError(apiError.field as Path<SeoFooterFormValues>, {
            message:
              apiError.messages?.[locale] ??
              apiError.messages?.en ??
              t("settings.seo.errors.invalid"),
          });
          mapped = true;
        }
      }
      if (!mapped) toast.error(parsed.message || t("settings.seo.toasts.error"));
    }
  });

  const exportJson = () => {
    const payload = toApiBody(getValues(), updatedAtRef.current ?? "");
    const settings: Record<string, unknown> = { ...payload };
    delete settings.expected_updated_at;
    const blob = new Blob([JSON.stringify(settings, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `heyroom-seo-footer-settings-${new Date().toISOString().slice(0, 10)}.json`;
    anchor.click();
    URL.revokeObjectURL(url);
  };

  const handleOgPick = async (file: File | undefined) => {
    if (!file) return;
    setOgUploading(true);
    try {
      const result = await uploadMutation.mutateAsync({
        data: { files: [file], title: "seo-og-image" },
      });
      const uploaded = (result as unknown as { data?: Array<{ id?: string }> }).data?.[0];
      if (uploaded?.id) {
        setValue("open_graph.image_file_id", uploaded.id, { shouldValidate: true });
      } else {
        toast.error(t("settings.seo.toasts.uploadError"));
      }
    } catch {
      toast.error(t("settings.seo.toasts.uploadError"));
    } finally {
      setOgUploading(false);
      if (ogInputRef.current) ogInputRef.current.value = "";
    }
  };

  if (settingsQuery.isLoading) {
    return (
      <div
        className="flex items-center gap-2 py-8 text-sm"
        style={{ color: "var(--text-muted)" }}
      >
        <Spinner /> {t("settings.panel.loading")}
      </div>
    );
  }
  if (settingsQuery.isError || !serverValue) {
    return <p className="py-8 text-sm text-red-600">{t("settings.panel.loadError")}</p>;
  }

  const localeSwitch = (
    <div
      className="inline-flex rounded-lg border p-0.5"
      style={{ borderColor: "var(--border)" }}
    >
      {(["vi", "en"] as const).map((lang) => (
        <button
          key={lang}
          type="button"
          onClick={() => setEditLocale(lang)}
          className={`rounded-md px-3 py-1 text-xs font-medium uppercase transition-colors ${
            editLocale === lang
              ? "bg-blue-600 text-white"
              : "text-slate-500 hover:text-slate-700"
          }`}
        >
          {lang}
        </button>
      ))}
    </div>
  );

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          {localeSwitch}
          <span className="text-xs" style={{ color: "var(--text-muted)" }}>
            {t("settings.seo.localeHint")}
          </span>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" onClick={exportJson}>
            <Download className="size-4" /> {t("settings.seo.export")}
          </Button>
          <Button type="submit" loading={isSubmitting || updateMutation.isPending}>
            {t("settings.seo.save")}
          </Button>
        </div>
      </div>

      {/* 1. Live Google snippet preview */}
      <Card>
        <CardHeader>
          <CardTitle>{t("settings.seo.sections.preview")}</CardTitle>
        </CardHeader>
        <CardContent>
          <SnippetPreview
            url={siteUrl}
            title={title[editLocale] ?? title.vi ?? ""}
            description={description[editLocale] ?? description.vi ?? ""}
            indexable={allowIndexing}
          />
        </CardContent>
      </Card>

      {/* 2. Search Engine Meta Tags */}
      <Card>
        <CardHeader>
          <CardTitle>{t("settings.seo.sections.meta")}</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-4">
          <div>
            <Input
              label={t("settings.seo.fields.defaultTitle")}
              {...register(loc("meta.title", editLocale))}
              maxLength={70}
            />
            <CharCounter
              length={(title[editLocale] ?? "").trim().length}
              max={70}
              min={50}
              idealMax={60}
              hint={t("settings.seo.hints.titleLength")}
            />
            {err(errors.meta?.title?.[editLocale]) && (
              <p className="mt-1 text-xs text-red-600">
                {err(errors.meta?.title?.[editLocale])}
              </p>
            )}
          </div>
          <div>
            <Input
              label={t("settings.seo.fields.titleTemplate")}
              {...register("meta.title_template")}
              maxLength={80}
            />
            <p className="mt-1 text-xs" style={{ color: "var(--text-muted)" }}>
              {t("settings.seo.hints.titleTemplate")}
            </p>
            {errors.meta?.title_template && (
              <p className="mt-1 text-xs text-red-600">{err(errors.meta.title_template)}</p>
            )}
          </div>
          <div>
            <Textarea
              label={t("settings.seo.fields.description")}
              rows={3}
              {...register(loc("meta.description", editLocale))}
              maxLength={200}
            />
            <CharCounter
              length={(description[editLocale] ?? "").trim().length}
              max={200}
              min={140}
              idealMax={160}
              hint={t("settings.seo.hints.descriptionLength")}
            />
            {err(errors.meta?.description?.[editLocale]) && (
              <p className="mt-1 text-xs text-red-600">
                {err(errors.meta?.description?.[editLocale])}
              </p>
            )}
          </div>
          <div>
            <Input
              label={t("settings.seo.fields.keywords")}
              placeholder={t("settings.seo.hints.keywords")}
              {...register(loc("meta.keywords", editLocale))}
            />
            {errors.meta?.keywords?.[editLocale] && (
              <p className="mt-1 text-xs text-red-600">
                {err(errors.meta?.keywords?.[editLocale])}
              </p>
            )}
          </div>
          <div>
            <Input
              label={t("settings.seo.fields.canonical")}
              value={siteUrl}
              readOnly
              disabled
            />
            <p className="mt-1 text-xs" style={{ color: "var(--text-muted)" }}>
              {t("settings.seo.hints.canonical")}
            </p>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <Input
                label={t("settings.seo.fields.googleVerification")}
                {...register("meta.google_verification")}
                maxLength={100}
              />
              {errors.meta?.google_verification && (
                <p className="mt-1 text-xs text-red-600">
                  {err(errors.meta.google_verification)}
                </p>
              )}
            </div>
            <div>
              <Input
                label={t("settings.seo.fields.bingVerification")}
                {...register("meta.bing_verification")}
                maxLength={100}
              />
              {errors.meta?.bing_verification && (
                <p className="mt-1 text-xs text-red-600">
                  {err(errors.meta.bing_verification)}
                </p>
              )}
            </div>
          </div>
          <label
            className="flex items-start gap-3 rounded-lg border p-3"
            style={{ borderColor: "var(--border)" }}
          >
            <input
              type="checkbox"
              className="mt-0.5 h-4 w-4"
              {...register("meta.allow_indexing")}
            />
            <span>
              <span className="block text-sm font-medium">
                {t("settings.seo.fields.allowIndexing")}
              </span>
              <span className="block text-xs" style={{ color: "var(--text-muted)" }}>
                {t("settings.seo.hints.allowIndexing")}
              </span>
            </span>
          </label>
        </CardContent>
      </Card>

      {/* 3. Open Graph & Social */}
      <Card>
        <CardHeader>
          <CardTitle>{t("settings.seo.sections.og")}</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <Input
                label={t("settings.seo.fields.ogTitle")}
                {...register(loc("open_graph.title", editLocale))}
                maxLength={100}
              />
              <CharCounter length={(ogTitle[editLocale] ?? "").trim().length} max={100} />
              {fieldError(errors.open_graph?.title?.[editLocale]) && (
                <p className="mt-1 text-xs text-red-600">
                  {err(errors.open_graph?.title?.[editLocale])}
                </p>
              )}
            </div>
            <Controller
              control={control}
              name="open_graph.twitter_card"
              render={({ field }) => (
                <Select
                  label={t("settings.seo.fields.twitterCard")}
                  value={field.value}
                  onChange={(event) =>
                    field.onChange(event.target.value as "summary" | "summary_large_image")
                  }
                  options={[
                    { value: "summary", label: "summary" },
                    { value: "summary_large_image", label: "summary_large_image" },
                  ]}
                />
              )}
            />
          </div>
          <div>
            <Textarea
              label={t("settings.seo.fields.ogDescription")}
              rows={3}
              {...register(loc("open_graph.description", editLocale))}
              maxLength={300}
            />
            <CharCounter length={(ogDescription[editLocale] ?? "").trim().length} max={300} />
            {fieldError(errors.open_graph?.description?.[editLocale]) && (
              <p className="mt-1 text-xs text-red-600">
                {err(errors.open_graph?.description?.[editLocale])}
              </p>
            )}
          </div>
          <div className="flex flex-col gap-2">
            <span className="text-sm font-medium">{t("settings.seo.fields.ogImage")}</span>
            <span className="text-xs" style={{ color: "var(--text-muted)" }}>
              {t("settings.seo.hints.ogImage")}
            </span>
            {ogPreviewUrl ? (
              <div className="relative aspect-[1200/630] max-w-md overflow-hidden rounded-xl bg-gray-100">
                <Image
                  src={ogPreviewUrl}
                  alt={t("settings.seo.fields.ogImage")}
                  fill
                  unoptimized
                  sizes="450px"
                  className="object-cover"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    setValue("open_graph.image_file_id", "", { shouldValidate: true })
                  }
                  className="absolute top-2 right-2 bg-white/90"
                >
                  <Trash2 className="size-4" /> {t("settings.seo.removeImage")}
                </Button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => ogInputRef.current?.click()}
                disabled={ogUploading}
                className="flex aspect-[1200/630] w-full max-w-md flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-gray-300 text-sm text-gray-500 transition hover:border-blue-500 hover:text-blue-700 disabled:opacity-60"
              >
                {ogUploading ? (
                  <>
                    <Loader2 className="size-5 animate-spin" /> {t("settings.seo.uploading")}
                  </>
                ) : (
                  <>
                    <ImageUp className="size-5" /> {t("settings.seo.uploadImage")}
                  </>
                )}
              </button>
            )}
            <input
              ref={ogInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={(event) => void handleOgPick(event.target.files?.[0])}
            />
          </div>
        </CardContent>
      </Card>

      {/* 4. Frontend Public Website Footer */}
      <Card>
        <CardHeader>
          <CardTitle>{t("settings.seo.sections.publicFooter")}</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-4">
          <div>
            <Textarea
              label={t("settings.seo.fields.about")}
              rows={3}
              {...register(loc("public_footer.about", editLocale))}
              maxLength={500}
            />
            {fieldError(errors.public_footer?.about?.[editLocale]) && (
              <p className="mt-1 text-xs text-red-600">
                {err(errors.public_footer?.about?.[editLocale])}
              </p>
            )}
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label={t("settings.seo.fields.column1Heading")}
              {...register(loc("public_footer.column1_heading", editLocale))}
              maxLength={60}
            />
            <Input
              label={t("settings.seo.fields.column2Heading")}
              {...register(loc("public_footer.column2_heading", editLocale))}
              maxLength={60}
            />
          </div>
          <div>
            <Input
              label={t("settings.seo.fields.publicCopyright")}
              {...register(loc("public_footer.copyright", editLocale))}
              maxLength={200}
            />
            <p className="mt-1 text-xs" style={{ color: "var(--text-muted)" }}>
              {t("settings.seo.hints.copyrightPlaceholders")}
            </p>
          </div>
          <label className="flex items-center gap-3">
            <input
              type="checkbox"
              className="h-4 w-4"
              {...register("public_footer.show_social")}
            />
            <span className="text-sm font-medium">{t("settings.seo.fields.showSocial")}</span>
          </label>
          {showSocial && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <Input
                  label={t("settings.seo.fields.facebookUrl")}
                  placeholder="https://facebook.com/..."
                  {...register("public_footer.social.facebook_url")}
                  maxLength={300}
                />
                {errors.public_footer?.social?.facebook_url && (
                  <p className="mt-1 text-xs text-red-600">
                    {err(errors.public_footer.social.facebook_url)}
                  </p>
                )}
              </div>
              <div>
                <Input
                  label={t("settings.seo.fields.zaloUrl")}
                  placeholder="https://zalo.me/..."
                  {...register("public_footer.social.zalo_url")}
                  maxLength={300}
                />
                {errors.public_footer?.social?.zalo_url && (
                  <p className="mt-1 text-xs text-red-600">
                    {err(errors.public_footer.social.zalo_url)}
                  </p>
                )}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* 5. Backend Dashboard Footer & Sidebar */}
      <Card>
        <CardHeader>
          <CardTitle>{t("settings.seo.sections.dashboardFooter")}</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label={t("settings.seo.fields.sidebarSubtitle")}
              {...register(loc("dashboard_footer.sidebar_subtitle", editLocale))}
              maxLength={60}
            />
            <Input
              label={t("settings.seo.fields.rightText")}
              {...register(loc("dashboard_footer.right_text", editLocale))}
              maxLength={120}
            />
          </div>
          <div>
            <Input
              label={t("settings.seo.fields.dashboardCopyright")}
              {...register(loc("dashboard_footer.copyright", editLocale))}
              maxLength={200}
            />
            <p className="mt-1 text-xs" style={{ color: "var(--text-muted)" }}>
              {t("settings.seo.hints.copyrightPlaceholders")}
            </p>
          </div>
          <label className="flex items-center gap-3">
            <input
              type="checkbox"
              className="h-4 w-4"
              {...register("dashboard_footer.show_version")}
            />
            <span className="text-sm font-medium">{t("settings.seo.fields.showVersion")}</span>
          </label>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button type="submit" loading={isSubmitting || updateMutation.isPending}>
          {t("settings.seo.saveFull")}
        </Button>
      </div>
    </form>
  );
}
