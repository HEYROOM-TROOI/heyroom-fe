"use client";

import { useState } from "react";
import { Upload, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { useUploadMultipleFiles } from "@/api/endpoints/files";
import { useAddResidentDocuments } from "@/api/endpoints/residents";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "@/lib/utils/toast";
import { queryKeys } from "@/lib/query/keys";
import type { DocumentUploadDialogProps, DocumentSlot } from "../_types";

export function DocumentUploadDialog({
  open,
  onOpenChange,
  residentId,
}: DocumentUploadDialogProps) {
  const queryClient = useQueryClient();
  const uploadMultipleFilesMutation = useUploadMultipleFiles();
  const addDocumentsMutation = useAddResidentDocuments();

  const [documents, setDocuments] = useState<DocumentSlot[]>([
    {
      type: "id_card_front",
      label: "Mặt trước CCCD",
      file: null,
      preview: null,
      uploading: false,
      fileId: null,
    },
    {
      type: "id_card_back",
      label: "Mặt sau CCCD",
      file: null,
      preview: null,
      uploading: false,
      fileId: null,
    },
    {
      type: "portrait",
      label: "Chân dung",
      file: null,
      preview: null,
      uploading: false,
      fileId: null,
    },
    {
      type: "bicycle",
      label: "Giấy tờ xe đạp",
      file: null,
      preview: null,
      uploading: false,
      fileId: null,
    },
    {
      type: "motorcycle",
      label: "Giấy tờ xe máy",
      file: null,
      preview: null,
      uploading: false,
      fileId: null,
    },
    {
      type: "car",
      label: "Giấy tờ ô tô",
      file: null,
      preview: null,
      uploading: false,
      fileId: null,
    },
  ]);

  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleFileSelect = (index: number, file: File | null) => {
    if (!file) return;
    const validTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
    if (!validTypes.includes(file.type)) {
      console.error("Invalid file type:", file.type);
      toast.error("Chỉ chấp nhận file ảnh (JPG, PNG, WEBP)");
      return;
    }

    const maxSize = 10 * 1024 * 1024;
    if (file.size > maxSize) {
      console.error("File too large:", file.size, "bytes. Max:", maxSize);
      toast.error("Kích thước file không được vượt quá 10MB");
      return;
    }

    if (file.size < 1024) {
      console.error("File too small:", file.size, "bytes");
      toast.error("File quá nhỏ, có thể bị lỗi");
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => {
      setDocuments((prev) =>
        prev.map((doc, i) =>
          i === index ? { ...doc, file, preview: reader.result as string } : doc,
        ),
      );
    };
    reader.onerror = () => {
      toast.error("Không thể đọc file");
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveFile = (index: number) => {
    setDocuments((prev) =>
      prev.map((doc, i) =>
        i === index ? { ...doc, file: null, preview: null, fileId: null } : doc,
      ),
    );
  };

  const handleUploadAll = async () => {
    const filesToUpload = documents.filter((doc) => doc.file && !doc.fileId);

    if (filesToUpload.length === 0) {
      toast.error("Vui lòng chọn ít nhất một file để upload");
      return;
    }

    setIsSubmitting(true);

    try {
      setDocuments((prev) =>
        prev.map((d) =>
          filesToUpload.some((f) => f.type === d.type) ? { ...d, uploading: true } : d,
        ),
      );

      try {
        const uploadResult = await uploadMultipleFilesMutation.mutateAsync({
          data: {
            files: filesToUpload.map((doc) => doc.file!),
            title: "Giấy tờ cư dân",
            description: `Giấy tờ đính kèm cho cư dân ${residentId}`,
          },
        });

        if (!uploadResult.data || uploadResult.data.length === 0) {
          console.error("No files returned from upload:", uploadResult);
          throw new Error("Không nhận được file ID từ server");
        }
        const uploadedFiles = uploadResult.data;

        if (uploadedFiles.length !== filesToUpload.length) {
          console.error("Mismatch in uploaded files count:", {
            sent: filesToUpload.length,
            received: uploadedFiles.length,
          });
          throw new Error("Số lượng file upload không khớp");
        }

        const updatedDocuments = documents.map((doc) => {
          const uploadIndex = filesToUpload.findIndex((f) => f.type === doc.type);
          if (uploadIndex !== -1) {
            return {
              ...doc,
              fileId: uploadedFiles[uploadIndex].id,
              uploading: false,
            };
          }
          return doc;
        });

        setDocuments(updatedDocuments);

        // Step 2: Batch link all uploaded files to resident documents
        // Using new API: POST /api/v1/residents/{id}/documents with array payload
        const docsToLink = updatedDocuments.filter((doc) => doc.fileId);

        if (docsToLink.length === 0) {
          throw new Error("Không có file nào được upload thành công");
        }

        // Validate all file IDs before sending
        const invalidDocs = docsToLink.filter(
          (doc) => !doc.fileId || doc.fileId.trim() === "",
        );
        if (invalidDocs.length > 0) {
          throw new Error("Có file không có ID hợp lệ");
        }

        // Map document type to API enum values.
        // Only the following types are valid: id_card, cccd_front, cccd_back, portrait,
        // passport, household_registration, temporary_residence, contract, other.
        // bicycle, motorcycle, car are not in the API enum — map to "other".
        const docTypeMap: Record<string, string> = {
          id_card_front: "cccd_front",
          id_card_back: "cccd_back",
          portrait: "portrait",
          bicycle: "other",
          motorcycle: "other",
          car: "other",
        };

        const documentsPayload = docsToLink.map((doc) => ({
          file_id: doc.fileId!,
          document_type: (docTypeMap[doc.type] || doc.type) as
            | "id_card"
            | "cccd_front"
            | "cccd_back"
            | "portrait"
            | "passport"
            | "household_registration"
            | "temporary_residence"
            | "contract"
            | "other",
          document_name: doc.label,
          is_primary: doc.type === "id_card_front",
        }));

        // Use the new batch upload hook
        await addDocumentsMutation.mutateAsync({
          id: residentId,
          data: documentsPayload,
        });

        // Success — re-fetch danh sách documents (không dùng optimistic update)
        toast.success(`Đã upload thành công ${docsToLink.length} giấy tờ`);
        await queryClient.invalidateQueries({
          queryKey: queryKeys.residents.documents(residentId),
        });

        // Reset and close
        setDocuments((prev) =>
          prev.map((doc) => ({
            ...doc,
            file: null,
            preview: null,
            fileId: null,
            uploading: false,
          })),
        );
        onOpenChange(false);
      } catch (error: unknown) {
        toast.apiError(error, "Không thể upload file");
        setDocuments((prev) => prev.map((d) => ({ ...d, uploading: false })));
      }
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Có lỗi xảy ra khi upload giấy tờ";
      if (!(error instanceof Error)) {
        toast.error(message);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="max-w-3xl"
        title="Upload giấy tờ đính kèm"
        description="Upload mặt trước, mặt sau CCCD và ảnh chân dung của cư dân"
      >
        <div className="grid grid-cols-3 gap-4">
          {documents.map((doc, index) => (
            <div key={doc.type} className="flex flex-col gap-2">
              <label className="text-sm font-medium text-gray-700">{doc.label}</label>

              {doc.preview ? (
                <div className="relative aspect-3/4 overflow-hidden rounded-lg border border-gray-200">
                  <img
                    src={doc.preview}
                    alt={doc.label}
                    className="h-full w-full object-cover"
                  />
                  {doc.uploading && (
                    <div className="absolute inset-0 bg-black/50">
                      <Spinner />
                    </div>
                  )}
                  {!doc.uploading && (
                    <button
                      onClick={() => handleRemoveFile(index)}
                      className="absolute top-2 right-2 rounded-full bg-red-500 p-1 text-white hover:bg-red-600"
                      disabled={isSubmitting}
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>
              ) : (
                <label
                  className="flex aspect-3/4 cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-gray-300 hover:border-gray-400"
                  htmlFor={`file-${doc.type}`}
                >
                  <Upload className="h-8 w-8 text-gray-400" />
                  <span className="mt-2 text-xs text-gray-500">Chọn ảnh</span>
                  <input
                    id={`file-${doc.type}`}
                    type="file"
                    accept="image/jpeg,image/jpg,image/png,image/webp"
                    className="hidden"
                    onChange={(e) => handleFileSelect(index, e.target.files?.[0] || null)}
                    disabled={isSubmitting}
                  />
                </label>
              )}
            </div>
          ))}
        </div>

        <div className="mt-6 flex justify-end gap-2">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isSubmitting}
          >
            Hủy
          </Button>
          <Button
            onClick={handleUploadAll}
            disabled={isSubmitting || documents.every((doc) => !doc.file)}
          >
            {isSubmitting ? "Đang upload..." : "Upload"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
