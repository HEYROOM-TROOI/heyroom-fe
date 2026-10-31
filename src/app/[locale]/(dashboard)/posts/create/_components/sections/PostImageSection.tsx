"use client";

import { useTranslations } from "next-intl";
import { ImagePlus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useRef, useState, DragEvent } from "react";
import { useUploadFile } from "@/api/endpoints/files";
import { getFileUrl } from "@/lib/utils/file-url";
import type { PostImageSectionProps } from "../../../_types";
import type { AxiosError } from "axios";

export function PostImageSection({ onUploaded, existingFiles }: PostImageSectionProps) {
  const t = useTranslations("content");
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const { mutateAsync: uploadFileMutation } = useUploadFile();

  const currentFile = existingFiles && existingFiles.length > 0 ? existingFiles[0] : null;

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const file = files[0];

    if (!file.type.startsWith("image/")) {
      alert(t("posts.image.selectImage"));
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert(t("posts.image.tooLarge"));
      return;
    }

    try {
      const response = await uploadFileMutation({
        data: {
          file: file,
          title: file.name,
          description: "Post image",
          note: "Uploaded from post create form",
          is_library: false,
        },
      });

      const apiResponse = response as unknown as Record<string, Record<string, unknown>>;
      const rawData = apiResponse?.data?.data ?? apiResponse?.data ?? apiResponse;
      const data = (rawData && typeof rawData === "object" ? rawData : {}) as Record<
        string,
        unknown
      >;

      if (data && onUploaded) {
        const fileId = String(data.id ?? "");
        let url = String(data.path ?? data.url ?? data.file_url ?? "");

        if (!url || url === "undefined" || url.trim() === "") {
          url = getFileUrl(fileId);
        }

        onUploaded({
          id: fileId,
          path: url,
        });
      }
    } catch (error: unknown) {
      console.error("UPLOAD IMAGE ERROR:", error);
      const err = error as AxiosError;
      const errorResponse = err?.response?.data as Record<string, unknown> | undefined;
      const message = String(
        errorResponse?.message || err?.message || t("posts.form.unknownError"),
      );
      alert(t("posts.image.uploadFailed", { message }));
    }
  };

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    handleFiles(e.dataTransfer.files);
  };

  const handleRemove = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (onUploaded) {
      onUploaded(null);
    }
  };

  const rawUrl = currentFile?.path;
  const finalSrc =
    rawUrl &&
    String(rawUrl).trim() !== "" &&
    String(rawUrl) !== "undefined" &&
    String(rawUrl) !== "null"
      ? String(rawUrl)
      : currentFile
        ? getFileUrl(currentFile.id)
        : "";

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>{t("posts.image.title")}</CardTitle>
          {!currentFile && (
            <Button
              variant="outline"
              size="sm"
              type="button"
              onClick={() => inputRef.current?.click()}
            >
              <ImagePlus className="mr-2 h-4 w-4" />
              {t("posts.image.uploadButton")}
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <div
          onDragOver={(e) => {
            if (!currentFile) {
              e.preventDefault();
              setDragOver(true);
            }
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={onDrop}
          onClick={() => !currentFile && inputRef.current?.click()}
          className={`relative overflow-hidden rounded-lg border-2 transition-all ${
            currentFile
              ? "min-h-[300px] cursor-default border-solid border-gray-200"
              : `cursor-pointer border-dashed py-12 text-center text-gray-400 ${
                  dragOver ? "border-blue-400 bg-blue-50" : "border-gray-200 hover:bg-gray-50"
                }`
          }`}
        >
          {currentFile && finalSrc ? (
            <div className="absolute inset-0 flex items-center justify-center bg-gray-50">
              <img
                src={finalSrc}
                alt={t("posts.image.altFallback")}
                className="h-full w-full object-cover"
              />
              <button
                type="button"
                onClick={handleRemove}
                className="absolute top-4 right-4 z-10 cursor-pointer rounded-full bg-red-500 p-2 text-white shadow-md transition-colors hover:bg-red-600"
                title={t("posts.image.removeTitle")}
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <>
              <ImagePlus className="mx-auto mb-2 h-8 w-8" />
              <p className="text-sm font-medium text-gray-600">{t("posts.image.dragHint")}</p>
              <p className="mt-1 text-xs text-gray-400">{t("posts.image.formatHint")}</p>
            </>
          )}

          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => handleFiles(e.target.files)}
          />
        </div>
      </CardContent>
    </Card>
  );
}
