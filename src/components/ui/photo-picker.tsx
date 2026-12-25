"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { ImagePlus, X } from "lucide-react";
import { uploadMultipleFiles } from "@/api/endpoints/files";
import { cn } from "@/lib/utils";
import { getFileUrl } from "@/lib/utils/file-url";
import { toast } from "@/lib/utils/toast";

/** Uploads right away and hands back private file ids; the form decides what to do with them. */
export function PhotoPicker({
  value,
  onChange,
  label,
  max = 10,
}: {
  value: string[];
  onChange: (ids: string[]) => void;
  label: string;
  max?: number;
}) {
  const t = useTranslations("common.components.photoPicker");
  const [uploading, setUploading] = useState(false);
  return (
    <div className="flex flex-wrap items-center gap-2">
      {value.map((fileId) => (
        <span key={fileId} className="relative">
          {/* eslint-disable-next-line @next/next/no-img-element -- private file served by our API */}
          <img
            src={getFileUrl(fileId)}
            alt=""
            className="size-16 rounded-lg border object-cover"
          />
          <button
            type="button"
            aria-label={t("remove")}
            onClick={() => onChange(value.filter((id) => id !== fileId))}
            className="absolute -top-1.5 -right-1.5 grid size-5 place-items-center rounded-full bg-slate-900 text-white"
          >
            <X className="size-3" />
          </button>
        </span>
      ))}
      <label
        className={cn(
          "inline-flex h-16 cursor-pointer items-center gap-2 rounded-lg border border-dashed px-3 text-xs font-medium text-slate-600 hover:border-[#123b70]/50",
          uploading && "opacity-60",
        )}
      >
        <ImagePlus className="size-4" aria-hidden /> {uploading ? t("uploading") : label}
        <input
          type="file"
          accept="image/*"
          multiple
          className="sr-only"
          disabled={uploading || value.length >= max}
          onChange={async (event) => {
            const files = [...(event.target.files ?? [])];
            event.target.value = "";
            if (!files.length) return;
            setUploading(true);
            try {
              const uploaded = await uploadMultipleFiles({
                files: files.slice(0, max - value.length),
                title: label,
              });
              onChange(
                [
                  ...value,
                  ...((uploaded.data ?? [])
                    .map((file) => file.id)
                    .filter(Boolean) as string[]),
                ].slice(0, max),
              );
            } catch (error) {
              toast.apiError(error, t("uploadError"));
            } finally {
              setUploading(false);
            }
          }}
        />
      </label>
    </div>
  );
}

export function Photos({ ids }: { ids?: string[] }) {
  if (!ids?.length) return null;
  return (
    <div className="mt-2 flex flex-wrap gap-2">
      {ids.map((fileId) => (
        <a key={fileId} href={getFileUrl(fileId)} target="_blank" rel="noreferrer">
          {/* eslint-disable-next-line @next/next/no-img-element -- private file served by our API */}
          <img
            src={getFileUrl(fileId)}
            alt=""
            className="size-16 rounded-lg border object-cover hover:opacity-90"
          />
        </a>
      ))}
    </div>
  );
}
