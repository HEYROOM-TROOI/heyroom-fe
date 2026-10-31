"use client";

import { useState, useEffect } from "react";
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
  PostDetailStatus,
  PostVisibility,
  PostTargetType,
  PostScopePayload,
  ExtendedPostUpdatePayload,
  UploadedFile,
  ApiErrorData,
  PostEditFormProps,
} from "../../../_types";
import { useGetPostById, useUpdatePost } from "@/api/endpoints/posts";
import { useQueryClient } from "@tanstack/react-query";

type Props = PostEditFormProps;

export function PostEditForm({ id }: Props) {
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
  const [saving, setSaving] = useState(false);

  const router = useRouter();
  const queryClient = useQueryClient();

  const { data: apiResponse, isLoading: loading } = useGetPostById(id, {
    query: { enabled: Boolean(id) },
  });
  const { mutateAsync: updatePostMutation } = useUpdatePost();

  const normalizeTargetType = (value: unknown): PostTargetType => {
    if (value === "all" || value === "building" || value === "room" || value === "floor") {
      return value;
    }
    return "all";
  };

  useEffect(() => {
    const rawResponse = apiResponse as unknown as Record<string, Record<string, unknown>>;
    const apiPost = (rawResponse?.data?.data ?? rawResponse?.data ?? rawResponse) as
      | Record<string, unknown>
      | undefined;

    if (!apiPost || !apiPost.id) return;

    const targetType = normalizeTargetType(apiPost.target_type ?? apiPost.targetType ?? "all");
    const targetIds = (apiPost.target_ids ?? apiPost.targetIds ?? []) as string[];
    const thumbnail = apiPost.thumbnail as Record<string, unknown> | undefined;
    const thumbnailId = apiPost.thumbnail_id ?? apiPost.thumbnailId ?? thumbnail?.id;

    // Compute all state values
    const newUploadedFiles: UploadedFile[] = thumbnailId
      ? [
          {
            id: String(thumbnailId),
            path: `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000"}/api/v1/files/${thumbnailId}/content?mode=view`,
            url: `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000"}/api/v1/files/${thumbnailId}/content?mode=view`,
            name: String(thumbnail?.name ?? "thumbnail.jpg"),
          },
        ]
      : [];

    const newTitle = String(apiPost.title ?? "");
    const newContent = String(apiPost.content ?? "");
    const newIsFeatured = Boolean(apiPost.is_featured ?? apiPost.isFeatured);

    let newVisibility: PostVisibility = "public";
    let newSelectedBuilding = "all";
    let newSelectedRooms: string[] = [];

    if (targetType === "all") {
      newVisibility = "public";
      newSelectedBuilding = "all";
      newSelectedRooms = [];
    } else if (targetType === "building") {
      newVisibility = "private";
      newSelectedBuilding = String(targetIds?.[0] ?? "");
      newSelectedRooms = [];
    } else if (targetType === "room") {
      newVisibility = "private";
      newSelectedBuilding = "";
      newSelectedRooms = Array.isArray(targetIds) ? targetIds : [];
    } else {
      newVisibility = "private";
      newSelectedBuilding = "all";
      newSelectedRooms = [];
    }

    const publishedAt = String(apiPost.published_at ?? apiPost.publishedAt ?? "");

    /* eslint-disable-next-line react-hooks/set-state-in-effect */
    setUploadedFiles(newUploadedFiles);
    setTitle(newTitle);
    setContent(newContent);
    setIsFeatured(newIsFeatured);
    setVisibility(newVisibility);
    setSelectedBuilding(newSelectedBuilding);
    setSelectedRooms(newSelectedRooms);
    setPublishNow(Boolean(publishedAt));
    setPublishTime(publishedAt);
  }, [apiResponse]);

  const toggleRoom = (roomId: string) => {
    setVisibility("private");
    setSelectedRooms((prev) =>
      prev.includes(roomId) ? prev.filter((item) => item !== roomId) : [...prev, roomId],
    );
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

  const buildScopePatch = (): PostScopePayload => {
    if (visibility === "public") {
      return { targetType: "all", targetIds: [] };
    }

    const roomIds = selectedRooms
      .map((id) => String(id || "").trim())
      .filter(isValidTargetId)
      .filter(checkValidUuidFormat);

    if (roomIds.length > 0) {
      return { targetType: "room", targetIds: roomIds };
    }

    const buildingId = String(selectedBuilding || "").trim();
    if (isValidTargetId(buildingId) && checkValidUuidFormat(buildingId)) {
      return { targetType: "building", targetIds: [buildingId] };
    }

    return { targetType: "all", targetIds: [] };
  };

  const buildPayload = (status: PostDetailStatus): ExtendedPostUpdatePayload => {
    const publishedAt =
      status === "published"
        ? publishNow
          ? new Date().toISOString()
          : publishTime || null
        : null;

    const scopePatch = buildScopePatch();
    const thumbnailId = uploadedFiles.length > 0 ? uploadedFiles[0].id : null;

    return {
      title: title.trim(),
      content: content.trim() || null,
      isFeatured,
      status,
      publishedAt,
      ...scopePatch,
      thumbnailId: thumbnailId,
    };
  };

  const handleSubmit = async (status: PostDetailStatus) => {
    if (!title.trim()) {
      alert(t("posts.form.titleRequired"));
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
      alert(t("posts.form.scopeRequiredEdit"));
      return;
    }

    const payload = buildPayload(status);

    try {
      setSaving(true);
      await updatePostMutation({
        id,
        data: payload as unknown as {
          title: string;
          content?: string | null;
          isFeatured?: boolean;
          status?: PostDetailStatus;
          thumbnailId: string | null;
        },
      });
      await queryClient.invalidateQueries({ queryKey: ["/api/v1/posts"] });

      alert(t("posts.form.updateSuccess"));
      router.push("/posts");
      router.refresh();
    } catch (error: unknown) {
      const err = error as AxiosError<ApiErrorData>;
      const errorData = err?.response?.data;
      console.error("UPDATE POST ERROR:", errorData ?? err);

      let message = errorData?.message || t("posts.form.unknownError");
      if (Array.isArray(errorData?.errors)) {
        message = errorData.errors
          .map((e) =>
            t("posts.form.errorLine", {
              field: e.field || t("posts.form.errorFieldFallback"),
              message: e.message || t("posts.form.errorInvalidFallback"),
            }),
          )
          .join("\n");
      }

      alert(t("posts.form.updateFailedWithMessage", { message }));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="text-sm text-gray-500">{t("posts.form.loading")}</div>;
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t("posts.form.editTitle")}
        description={t("posts.detail.idLabel", { id })}
        actions={
          <div className="flex gap-2">
            <Link href={`/posts/${id}`}>
              <Button variant="outline" leftIcon={<ArrowLeft className="h-4 w-4" />}>
                {t("posts.actions.cancel")}
              </Button>
            </Link>

            <Button
              variant="secondary"
              leftIcon={<Save className="h-4 w-4" />}
              disabled={saving}
              onClick={() => handleSubmit("draft")}
            >
              {saving ? t("posts.form.saving") : t("posts.actions.saveDraft")}
            </Button>

            <Button
              leftIcon={<Send className="h-4 w-4" />}
              disabled={saving}
              onClick={() => handleSubmit("published")}
            >
              {saving ? t("posts.form.updating") : t("posts.actions.updateAndPublish")}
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
            onUploaded={(file) => {
              if (!file) {
                setUploadedFiles([]);
              } else {
                setUploadedFiles([
                  {
                    id: file.id,
                    path: file.path || file.url || "",
                    url: file.url || file.path || "",
                    name: file.name || "new-image.jpg",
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
            onVisibilityChange={(value) => {
              setVisibility(value);
              if (value === "public") {
                setSelectedBuilding("all");
                setSelectedRooms([]);
              }
            }}
            onFeaturedChange={setIsFeatured}
          />

          <PostScopeSection
            selectedBuilding={selectedBuilding}
            selectedRooms={selectedRooms}
            onBuildingChange={(value) => {
              setSelectedBuilding(value);
              setSelectedRooms([]);
              if (value === "all") {
                setVisibility("public");
              } else {
                setVisibility("private");
              }
            }}
            onRoomToggle={toggleRoom}
          />
        </div>
      </div>
    </div>
  );
}
