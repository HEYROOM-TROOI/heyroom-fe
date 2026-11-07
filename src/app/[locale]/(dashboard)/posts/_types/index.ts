import type { BadgeVariant } from "@/components/ui/badge";
import type { PostFormSchemaValues } from "@/lib/validations/post-editor";

/**
 * Moderation statuses mirror the backend `PostModerationStatus` contract.
 * Clients never publish directly — PUBLISHED is only reached through an
 * admin approval (C-01 §4).
 */
export type PostModerationStatus =
  | "DRAFT"
  | "PENDING_REVIEW"
  | "CHANGES_REQUESTED"
  | "PUBLISHED"
  | "REJECTED"
  | "ARCHIVED";

export type EditorialCategory = "NEWS" | "RENTAL_SKILL" | "EXPERIENCE";

export type StatusConfigEntry = {
  labelKey: string;
  variant: BadgeVariant;
};

export const POST_STATUS_CONFIG: Record<PostModerationStatus, StatusConfigEntry> = {
  DRAFT: { labelKey: "status.DRAFT", variant: "secondary" as const },
  PENDING_REVIEW: { labelKey: "status.PENDING_REVIEW", variant: "warning" as const },
  CHANGES_REQUESTED: { labelKey: "status.CHANGES_REQUESTED", variant: "warning" as const },
  PUBLISHED: { labelKey: "status.PUBLISHED", variant: "success" as const },
  REJECTED: { labelKey: "status.REJECTED", variant: "danger" as const },
  ARCHIVED: { labelKey: "status.ARCHIVED", variant: "secondary" as const },
};

/** Statuses the author may edit in place (published edits go through revisions). */
export const EDITABLE_STATUSES: readonly PostModerationStatus[] = [
  "DRAFT",
  "CHANGES_REQUESTED",
  "REJECTED",
];

export const SUBMITTABLE_STATUSES: readonly PostModerationStatus[] = [
  "DRAFT",
  "CHANGES_REQUESTED",
  "REJECTED",
];

export const STATUS_FILTERS: readonly PostModerationStatus[] = [
  "DRAFT",
  "PENDING_REVIEW",
  "CHANGES_REQUESTED",
  "PUBLISHED",
  "REJECTED",
  "ARCHIVED",
];

export const CATEGORY_VALUES: readonly EditorialCategory[] = [
  "NEWS",
  "RENTAL_SKILL",
  "EXPERIENCE",
];

/** UI-side shape of a row from `GET /api/v1/posts` (OwnerPost contract). */
export interface OwnerPostRow {
  id: string;
  slug: string | null;
  title: string;
  status: PostModerationStatus;
  editorial_category: EditorialCategory;
  coverUrl: string | null;
  author_display_name: string | null;
  published_at: string | null;
  submitted_at: string | null;
  reviewed_at: string | null;
  review_note: string | null;
  hasPendingRevision: boolean;
  updated_at: string;
}

export interface PostsTableProps {
  posts: OwnerPostRow[];
  onArchive: (id: string) => void;
  onSubmit: (id: string) => void;
  busyId: string | null;
}

/**
 * UI-side shape of the post editor form (Task 47). Mirrors `PostFormSchemaValues`
 * from `@/lib/validations/post-editor` — the form is RHF + Zod per Engineering
 * Rules B.1/B.2, so this alias keeps page code readable.
 */
export type PostFormValues = PostFormSchemaValues;

/** Body-image row as returned by the owner post DTO working set. */
export interface PostFormMediaRow {
  id: string;
  file_id: string;
  mime_type: string;
  url: string;
  alt_text: string;
  caption: string | null;
  source_url: string | null;
  credit: string | null;
  license_info: string | null;
}
