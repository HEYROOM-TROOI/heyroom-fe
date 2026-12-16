"use client";

import { useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { useIsMutating, useQueryClient } from "@tanstack/react-query";
import { ImageUp, Trash2 } from "lucide-react";
import {
  getGetSeoFooterSettingsQueryKey,
  useGetSeoFooterSettings,
  useUpdateSeoFooterSettings,
} from "@/api/endpoints/site-settings";
import { useUploadMultipleFiles } from "@/api/endpoints/files";
import type { SeoFooterSettings } from "@/api/models/seoFooterSettings";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import baseConfig from "@/lib/configs/base";
import { toast } from "@/lib/utils/toast";
import { cn } from "@/lib/utils";

export type Localized = { vi: string | null; en: string | null };

/** Vietnamese and English side by side, so a missing translation is visible while editing. */
export function LocalizedField({
  label,
  value,
  onChange,
  maxLength,
  multiline = false,
}: {
  label: string;
  value: Localized;
  onChange: (value: Localized) => void;
  maxLength: number;
  multiline?: boolean;
}) {
  const Field = multiline ? Textarea : Input;
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {(["vi", "en"] as const).map((lang) => (
        <Field
          key={lang}
          label={`${label} (${lang.toUpperCase()})`}
          maxLength={maxLength}
          value={value[lang] ?? ""}
          onChange={(event: { target: { value: string } }) =>
            onChange({ ...value, [lang]: event.target.value })
          }
        />
      ))}
    </div>
  );
}

export function CheckboxField({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
      <input
        type="checkbox"
        className="size-4 accent-[#123b70]"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
      />
      {label}
    </label>
  );
}

const toLocalInput = (iso: string | null) => {
  if (!iso) return "";
  const date = new Date(iso);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000)
    .toISOString()
    .slice(0, 16);
};

/** Optional start and end; empty means "right away" and "no end". */
export function ScheduleFields({
  startsAt,
  endsAt,
  onChange,
}: {
  startsAt: string | null;
  endsAt: string | null;
  onChange: (patch: { starts_at?: string | null; ends_at?: string | null }) => void;
}) {
  const t = useTranslations("promotions.common");
  const toIso = (value: string) => (value ? new Date(value).toISOString() : null);
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <Input
        type="datetime-local"
        label={t("startsAt")}
        value={toLocalInput(startsAt)}
        onChange={(event) => onChange({ starts_at: toIso(event.target.value) })}
      />
      <Input
        type="datetime-local"
        label={t("endsAt")}
        value={toLocalInput(endsAt)}
        onChange={(event) => onChange({ ends_at: toIso(event.target.value) })}
      />
    </div>
  );
}

/** Not yet saved images are only readable by the uploader, through the private files endpoint. */
export const draftImageUrl = (fileId: string) => `/api/v1/files/${fileId}/content`;

/** Saving while a picture is still uploading would silently drop it, so save buttons wait for this. */
export const useUploading = () => useIsMutating({ mutationKey: ["uploadMultipleFiles"] }) > 0;

export function ImageField({
  label,
  hint,
  fileId,
  fallback,
  onChange,
  className,
}: {
  label: string;
  hint?: string;
  fileId: string | null;
  /** Bundled picture the site shows while nothing is uploaded. */
  fallback?: string | null;
  onChange: (fileId: string | null) => void;
  className?: string;
}) {
  const t = useTranslations("promotions.common");
  const inputRef = useRef<HTMLInputElement>(null);
  const upload = useUploadMultipleFiles();

  const pick = async (file: File | undefined) => {
    if (!file) return;
    try {
      const result = await upload.mutateAsync({
        data: { files: [file], title: "site-image" },
      });
      const id = (result as unknown as { data?: Array<{ id?: string }> }).data?.[0]?.id;
      if (!id) throw new Error("missing file id");
      onChange(id);
    } catch (error) {
      toast.apiError(error, t("uploadError"));
    } finally {
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div>
      <p className="text-sm font-medium text-slate-700">{label}</p>
      {hint && <p className="mt-0.5 text-xs text-slate-500">{hint}</p>}
      <div className="mt-2 flex flex-wrap items-center gap-3">
        {(fileId || fallback) && (
          // eslint-disable-next-line @next/next/no-img-element -- private file behind the session cookie
          <img
            src={fileId ? `${baseConfig.backendDomain}${draftImageUrl(fileId)}` : fallback!}
            alt=""
            className={cn("rounded-lg border bg-slate-50 object-cover", className)}
          />
        )}
        <Button
          type="button"
          variant="outline"
          size="sm"
          loading={upload.isPending}
          leftIcon={<ImageUp />}
          onClick={() => inputRef.current?.click()}
        >
          {fileId || fallback ? t("replaceImage") : t("uploadImage")}
        </Button>
        {fileId && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            leftIcon={<Trash2 />}
            onClick={() => onChange(null)}
          >
            {fallback ? t("useDefaultImage") : t("removeImage")}
          </Button>
        )}
      </div>
      <input
        ref={inputRef}
        type="file"
        aria-label={label}
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={(event) => void pick(event.target.files?.[0])}
      />
    </div>
  );
}

/**
 * Hero image and footer live in the shared site-settings row. Each panel edits only its own part on top
 * of the latest saved row; a save that lost a race (409) reloads instead of overwriting the other admin.
 */
export function useSiteSettingsPart<T>(
  read: (settings: SeoFooterSettings) => T,
  write: (settings: SeoFooterSettings, part: T) => SeoFooterSettings,
) {
  const t = useTranslations("promotions.common");
  const queryClient = useQueryClient();
  const query = useGetSeoFooterSettings();
  const update = useUpdateSeoFooterSettings();
  const [edited, setEdited] = useState<T | null>(null);
  const row = query.data?.data;
  const draft = edited ?? (row ? read(row.value) : null);

  const save = async () => {
    if (!row || draft === null) return;
    try {
      await update.mutateAsync({
        data: {
          ...write(row.value, draft),
          expected_updated_at: row.updated_at ?? new Date(0).toISOString(),
        },
      });
      await queryClient.invalidateQueries({ queryKey: getGetSeoFooterSettingsQueryKey() });
      setEdited(null);
      toast.success(t("savedSite"));
    } catch (error) {
      toast.apiError(error, t("saveError"));
      if ((error as { status?: number }).status === 409) await query.refetch();
    }
  };

  return {
    draft,
    setDraft: setEdited,
    dirty: edited !== null,
    save,
    saving: update.isPending,
    isError: query.isError,
  };
}
