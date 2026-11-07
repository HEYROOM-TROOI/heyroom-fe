import { z } from "zod";

/**
 * Task 47 §5 — owner post editor validation. Mirrors the BE `PostWriteBody`
 * contract (Zod both sides, HeyRoom override O-1). The editorial image policy
 * (1–3 images: cover + up to 2 body images, each placed in the content with an
 * `[image:<file_id>]` marker line) is enforced here and re-validated server
 * side; clients never bypass moderation.
 */
const MESSAGES = {
  vi: {
    titleRequired: "Tiêu đề là bắt buộc",
    titleMax: "Tiêu đề tối đa 255 ký tự",
    contentRequired: "Nội dung là bắt buộc",
    contentMax: "Nội dung tối đa 50.000 ký tự",
    excerptMax: "Tóm tắt tối đa 600 ký tự",
    categoryRequired: "Chọn chuyên mục",
    displayNameMax: "Tên hiển thị tối đa 120 ký tự",
    seoTitleMax: "Tiêu đề SEO tối đa 255 ký tự",
    seoDescriptionMax: "Mô tả SEO tối đa 500 ký tự",
    coverAltMax: "Mô tả thay thế (alt) tối đa 300 ký tự",
    coverAltRequired: "Ảnh bìa cần mô tả thay thế (alt)",
    coverCaptionMax: "Chú thích ảnh bìa tối đa 500 ký tự",
    coverSourceMax: "Nguồn ảnh bìa tối đa 1000 ký tự",
    coverSourceInvalid: "Nguồn ảnh phải là URL hợp lệ (hoặc để trống)",
    coverCreditMax: "Ghi công ảnh bìa tối đa 200 ký tự",
    coverLicenseMax: "Giấy phép ảnh bìa tối đa 300 ký tự",
    altRequired: "Mỗi ảnh thân bài cần mô tả thay thế (alt)",
    altMax: "Mô tả thay thế tối đa 300 ký tự",
    captionMax: "Chú thích tối đa 500 ký tự",
    sourceMax: "Nguồn ảnh tối đa 1000 ký tự",
    sourceInvalid: "Nguồn ảnh phải là URL hợp lệ (hoặc để trống)",
    creditMax: "Ghi công tối đa 200 ký tự",
    licenseMax: "Giấy phép tối đa 300 ký tự",
    maxImages: "Tối đa 2 ảnh thân bài (không tính ảnh bìa)",
    markerMissing: "Ảnh thân bài chưa được chèn vào nội dung bằng dòng [image:<id>]",
    markerDangling: "Nội dung có dòng [image:<id>] không khớp ảnh thân bài nào",
    markerDuplicate: "Mỗi ảnh thân bài chỉ được chèn một lần trong nội dung",
    markerCoverConflict: "Ảnh bìa không được dùng đồng thời làm ảnh thân bài",
  },
  en: {
    titleRequired: "Title is required",
    titleMax: "Title is limited to 255 characters",
    contentRequired: "Content is required",
    contentMax: "Content is limited to 50,000 characters",
    excerptMax: "Excerpt is limited to 600 characters",
    categoryRequired: "Pick a category",
    displayNameMax: "Display name is limited to 120 characters",
    seoTitleMax: "SEO title is limited to 255 characters",
    seoDescriptionMax: "SEO description is limited to 500 characters",
    coverAltMax: "Alt text is limited to 300 characters",
    coverAltRequired: "The cover needs alt text",
    coverCaptionMax: "Cover caption is limited to 500 characters",
    coverSourceMax: "Cover source is limited to 1000 characters",
    coverSourceInvalid: "Cover source must be a valid URL (or leave empty)",
    coverCreditMax: "Cover credit is limited to 200 characters",
    coverLicenseMax: "Cover license is limited to 300 characters",
    altRequired: "Each body image needs alt text",
    altMax: "Alt text is limited to 300 characters",
    captionMax: "Caption is limited to 500 characters",
    sourceMax: "Source is limited to 1000 characters",
    sourceInvalid: "Source must be a valid URL (or leave empty)",
    creditMax: "Credit is limited to 200 characters",
    licenseMax: "License is limited to 300 characters",
    maxImages: "At most 2 body images (the cover is separate)",
    markerMissing:
      "A body image has not been inserted into the content with an [image:<id>] line",
    markerDangling: "The content has an [image:<id>] line without a matching body image",
    markerDuplicate: "Each body image may be inserted once in the content",
    markerCoverConflict: "The cover image cannot double as a body image",
  },
} as const;

const MARKER_LINE =
  /^\[image:[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\]$/i;

/** Optional URL field: empty string means "not provided". */
const optionalUrl = z
  .union([z.literal(""), z.url()], { message: MESSAGES.vi.sourceInvalid })
  .refine((value) => value.length <= 1000, { message: MESSAGES.vi.sourceMax });

export const postMediaInputSchema = z.object({
  file_id: z.uuid(),
  alt_text: z.string().trim().min(1, MESSAGES.vi.altRequired).max(300, MESSAGES.vi.altMax),
  caption: z.string().trim().max(500, MESSAGES.vi.captionMax),
  source_url: optionalUrl,
  credit: z.string().trim().max(200, MESSAGES.vi.creditMax),
  license_info: z.string().trim().max(300, MESSAGES.vi.licenseMax),
});

export const postFormSchema = z
  .object({
    title: z.string().trim().min(1, MESSAGES.vi.titleRequired).max(255, MESSAGES.vi.titleMax),
    editorial_category: z.enum(["NEWS", "RENTAL_SKILL", "EXPERIENCE"], {
      message: MESSAGES.vi.categoryRequired,
    }),
    locale: z.enum(["vi", "en"]),
    excerpt: z.string().trim().max(600, MESSAGES.vi.excerptMax),
    content: z
      .string()
      .min(1, MESSAGES.vi.contentRequired)
      .max(50_000, MESSAGES.vi.contentMax),
    author_display_name: z.string().trim().max(120, MESSAGES.vi.displayNameMax),
    seo_title: z.string().trim().max(255, MESSAGES.vi.seoTitleMax),
    seo_description: z.string().trim().max(500, MESSAGES.vi.seoDescriptionMax),
    cover_file_id: z.uuid().nullable(),
    cover_alt_text: z.string().trim().max(300, MESSAGES.vi.coverAltMax),
    cover_caption: z.string().trim().max(500, MESSAGES.vi.coverCaptionMax),
    cover_source_url: optionalUrl,
    cover_credit: z.string().trim().max(200, MESSAGES.vi.coverCreditMax),
    cover_license_info: z.string().trim().max(300, MESSAGES.vi.coverLicenseMax),
    body_images: z.array(postMediaInputSchema).max(2, MESSAGES.vi.maxImages),
  })
  .superRefine((values, ctx) => {
    const markers = values.content
      .split("\n")
      .map((line) => line.trim().toLocaleLowerCase().match(MARKER_LINE)?.[1])
      .filter((id): id is string => Boolean(id));

    if (markers.length > values.body_images.length) {
      ctx.addIssue({
        code: "custom",
        path: ["content"],
        message:
          markers.length > new Set(markers).size
            ? MESSAGES.vi.markerDuplicate
            : MESSAGES.vi.markerDangling,
      });
    }

    const markerIds = new Set(markers);
    const imageIds = values.body_images.map((image) => image.file_id.toLowerCase());
    if (new Set(imageIds).size !== imageIds.length) {
      ctx.addIssue({
        code: "custom",
        path: ["body_images"],
        message: MESSAGES.vi.markerDuplicate,
      });
      return;
    }
    for (const id of imageIds) {
      if (!markerIds.has(id)) {
        ctx.addIssue({
          code: "custom",
          path: ["body_images"],
          message: MESSAGES.vi.markerMissing,
        });
        return;
      }
      if (values.cover_file_id && id === values.cover_file_id.toLowerCase()) {
        ctx.addIssue({
          code: "custom",
          path: ["body_images"],
          message: MESSAGES.vi.markerCoverConflict,
        });
        return;
      }
    }
    for (const id of markerIds) {
      if (!imageIds.includes(id)) {
        ctx.addIssue({
          code: "custom",
          path: ["content"],
          message: MESSAGES.vi.markerDangling,
        });
        return;
      }
    }
    if (values.cover_file_id && !values.cover_alt_text.trim()) {
      ctx.addIssue({
        code: "custom",
        path: ["cover_alt_text"],
        message: MESSAGES.vi.coverAltRequired,
      });
    }
  });

export type PostFormSchemaValues = z.infer<typeof postFormSchema>;
