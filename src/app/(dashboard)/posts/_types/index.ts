import type { BadgeVariant } from "@/components/ui/badge";

export type PostStatus = "draft" | "published" | "archived";
export type PostDetailStatus = "draft" | "published" | "archived";

export type PostVisibility = "public" | "private";
export type PostTargetType = "all" | "building" | "room" | "floor";

export interface Post {
  id: string;
  title: string;
  status: PostStatus;
  author: string;
  scope: string;
  visibility: PostVisibility;
  isFeatured: boolean;
  buildingIds?: string[];
  roomIds?: string[];
  publishedAt: string | null;
  imageUrl?: string;
  fileIds?: string[];
}

export interface PostDetail {
  id: string;
  title: string;
  content: string;
  status: PostDetailStatus;
  author: string;
  scope: string;
  visibility: PostVisibility;
  isFeatured: boolean;
  buildingIds?: string[];
  roomIds?: string[];
  publishedAt: string;
  tags: string[];
}

export type PostScopePayload = {
  targetType: Exclude<PostTargetType, "floor">;
  targetIds: string[];
};

export type PostUpdatePayload = {
  title: string;
  content: string | null;
  isFeatured: boolean;
  status: PostDetailStatus;
  publishedAt: string | null;
} & Partial<PostScopePayload>;

export type UploadedFile = {
  id: string;
  path?: string;
  url?: string;
  name?: string;
};

export interface ExtendedPostDetail extends PostDetail {
  thumbnailId?: string;
}

export type ExtendedPostUpdatePayload = PostUpdatePayload & {
  thumbnailId: string | null;
};

export interface ApiErrorData {
  errors?: Array<{ message?: string; msg?: string; field?: string; code?: string }>;
  message?: string;
  error?: string;
}

export type ApiRow = Record<string, unknown>;

export type StatusConfigEntry = {
  label: string;
  variant: BadgeVariant;
};

export type PostStatusConfig = Record<string, StatusConfigEntry>;
export type PostStatusLabels = Record<string, string>;

export const POST_STATUS_CONFIG: PostStatusConfig = {
  published: { label: "Đã đăng", variant: "success" as const },
  draft: { label: "Bản nháp", variant: "secondary" as const },
  archived: { label: "Đã ẩn", variant: "danger" as const },
};

export const POST_STATUS_LABELS: PostStatusLabels = {
  published: "Đã đăng",
  draft: "Bản nháp",
  archived: "Đã ẩn",
};

export interface PostContentSectionProps {
  title: string;
  content: string;
  onTitleChange: (value: string) => void;
  onContentChange: (value: string) => void;
}

export interface PostPropertiesSectionProps {
  visibility: PostVisibility;
  isFeatured: boolean;
  onVisibilityChange: (value: PostVisibility) => void;
  onFeaturedChange: (value: boolean) => void;
}

export interface PostImageSectionProps {
  existingFiles?: UploadedFile[];
  onUploaded: (file: UploadedFile | null) => void;
}

export interface PostScopeSectionProps {
  selectedBuilding: string;
  selectedRooms: string[];
  onBuildingChange: (value: string) => void;
  onRoomToggle: (roomId: string) => void;
}

export interface PostScopeSectionCreateProps extends PostScopeSectionProps {
  selectedBeds?: string[];
  onBedToggle?: (bedId: string) => void;
}

export interface PostDetailContentProps {
  post: PostDetail;
}

export interface PostDetailSidebarProps {
  post: PostDetail;
}

export interface PostsTableProps {
  posts: Post[];
  statusConfig: PostStatusConfig;
  onDelete?: (id: string) => void;
  onArchive?: (id: string) => void;
}

export interface PostEditFormProps {
  id: string;
}
