"use client";

import { useState } from "react";
import { Link, useRouter } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { AxiosError } from "axios";
import { ArrowLeft, Save, Send } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import {
  PostContentSection,
  PostImageSection,
  PostPropertiesSection,
  PostScopeSection,
} from "./sections";

import type {
  PostVisibility,
  PostDetailStatus,
  UploadedFile,
  ApiErrorData,
} from "../../_types";
import { useCreatePost } from "@/api/endpoints/posts";

export function PostCreateForm() {
  const t = useTranslations("content");
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");

  const [visibility, setVisibility] = useState<PostVisibility>("public");
  const [isFeatured, setIsFeatured] = useState(false);

  const [selectedBuilding, setSelectedBuilding] = useState("all");
  const [selectedRooms, setSelectedRooms] = useState<string[]>([]);

  const [publishNow, setPublishNow] = useState(true);
  const [publishTime, setPublishTime] = useState("");
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);

  const router = useRouter();
  const { mutateAsync: createPostMutation } = useCreatePost();

  const toggleRoom = (roomId: string) => {
    setVisibility("private");
    setSelectedRooms((prev) =>
      prev.includes(roomId) ? prev.filter((id) => id !== roomId) : [...prev, roomId],
    );
  };

  const handleBuildingChange = (value: string) => {
    setSelectedBuilding(value);
    setSelectedRooms([]);

    if (value === "all") {
      setVisibility("public");
    } else {
      setVisibility("private");
    }
  };

  const handleVisibilityChange = (value: PostVisibility) => {
    setVisibility(value);
    if (value === "public") {
      setSelectedBuilding("all");
      setSelectedRooms([]);
    }
  };

  const checkValidUuidFormat = (val: string): boolean => {
    return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
      val,
    );
  };

  const isValidTargetId = (value: unknown): boolean => {
    const id = String(value || "").trim();
    return id !== "" && id !== "all" && id !== "undefined" && id !== "null";
  };

  const buildPayload = (status: PostDetailStatus): Record<string, unknown> => {
    if (visibility === "public" || selectedBuilding === "all") {
      return {
        title: title.trim(),
        content: content.trim() || undefined,
        targetType: "all",
        targetIds: [],
        isFeatured,
        status,
        thumbnailId: uploadedFiles.length > 0 ? uploadedFiles[0].id : null,
        publishedAt:
          status === "published"
            ? publishNow
              ? new Date().toISOString()
              : publishTime || null
            : null,
      };
    }

    const roomIds = selectedRooms
      .map((id) => String(id || "").trim())
      .filter(isValidTargetId)
      .filter(checkValidUuidFormat);

    const cleanBuilding = String(selectedBuilding || "").trim();
    const isBuildingUuid =
      isValidTargetId(cleanBuilding) && checkValidUuidFormat(cleanBuilding);

    let targetType: "all" | "building" | "room" = "all";
    let targetIds: string[] = [];

    if (roomIds.length > 0) {
      targetType = "room";
      targetIds = roomIds;
    } else if (isBuildingUuid) {
      targetType = "building";
      targetIds = [cleanBuilding];
    }

    const publishedAt =
      status === "published"
        ? publishNow
          ? new Date().toISOString()
          : publishTime || null
        : null;

    const thumbnailId = uploadedFiles.length > 0 ? uploadedFiles[0].id : null;

    return {
      title: title.trim(),
      content: content.trim() || undefined,
      targetType,
      targetIds,
      isFeatured,
      status,
      thumbnailId,
      publishedAt,
    };
  };

  const handleSubmit = async (status: PostDetailStatus) => {
    if (!title.trim()) {
      alert(t("posts.form.titleRequired"));
      return;
    }

    if (!content.trim()) {
      alert(t("posts.form.contentRequired"));
      return;
    }

    const cleanBuilding = String(selectedBuilding || "").trim();
    const hasSelectedBuilding =
      cleanBuilding !== "" &&
      cleanBuilding !== "all" &&
      cleanBuilding !== "undefined" &&
      cleanBuilding !== "null";
    const hasSelectedRooms =
      selectedRooms.filter((id) => id && String(id).trim() !== "").length > 0;

    if (visibility === "private" && !hasSelectedBuilding && !hasSelectedRooms) {
      alert(t("posts.form.scopeRequiredCreate"));
      return;
    }

    const payload = buildPayload(status);

    try {
      const safePayload = payload as unknown as Record<string, unknown> & {
        title: string;
        targetType: "all" | "building" | "room";
      };

      await createPostMutation({
        data: safePayload as unknown as Parameters<typeof createPostMutation>[0]["data"],
      });
      router.push("/posts");
    } catch (error: unknown) {
      const err = error as AxiosError<ApiErrorData>;
      const errorData = err?.response?.data;

      console.error("CREATE POST ERROR:", errorData ?? err);

      const message = Array.isArray(errorData?.errors)
        ? errorData.errors
            .map((item) => item.message || item.msg || JSON.stringify(item))
            .join("\n")
        : errorData?.message || errorData?.error || t("posts.form.unknownError");

      alert(
        status === "draft"
          ? t("posts.form.saveDraftFailedWithMessage", { message })
          : t("posts.form.publishFailedWithMessage", { message }),
      );
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t("posts.form.createTitle")}
        description={t("posts.form.createDescription")}
        actions={
          <div className="flex gap-2">
            <Link href="/posts">
              <Button variant="outline" leftIcon={<ArrowLeft className="h-4 w-4" />}>
                {t("posts.actions.back")}
              </Button>
            </Link>

            <Button
              variant="secondary"
              leftIcon={<Save className="h-4 w-4" />}
              onClick={() => handleSubmit("draft")}
            >
              {t("posts.actions.saveDraft")}
            </Button>

            <Button
              leftIcon={<Send className="h-4 w-4" />}
              onClick={() => handleSubmit("published")}
            >
              {t("posts.actions.publishNow")}
            </Button>
          </div>
        }
      />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="flex flex-col gap-6 xl:col-span-2">
          <PostContentSection
            title={title}
            content={content}
            onTitleChange={setTitle}
            onContentChange={setContent}
          />

          <PostImageSection
            onUploaded={(f) => {
              if (f === null) {
                setUploadedFiles([]);
              } else {
                setUploadedFiles([
                  {
                    id: f.id,
                    path: f.path || "",
                    url: f.path || "",
                    name: "thumbnail.jpg",
                  },
                ]);
              }
            }}
            existingFiles={uploadedFiles}
          />
        </div>

        <div className="flex flex-col gap-6">
          <PostPropertiesSection
            visibility={visibility}
            isFeatured={isFeatured}
            onVisibilityChange={handleVisibilityChange}
            onFeaturedChange={setIsFeatured}
          />

          <PostScopeSection
            selectedBuilding={selectedBuilding}
            selectedRooms={selectedRooms}
            onBuildingChange={handleBuildingChange}
            onRoomToggle={toggleRoom}
          />
        </div>
      </div>
    </div>
  );
}
