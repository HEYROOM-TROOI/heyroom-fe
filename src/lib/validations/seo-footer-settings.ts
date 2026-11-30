import { z } from "zod";
import type { SeoFooterSettings } from "@/api/models/seoFooterSettings";

/**
 * Form-side mirror of heyroom-be/src/contracts/site-settings/schema.ts limits.
 * Localized fields keep null values as "" — BE normalizes "" → null on PUT.
 * Keywords are edited as comma-separated strings and split into arrays on submit.
 * Zod messages are i18n codes resolved under settings.seo.errors.*.
 */

const loc = (max: number) =>
  z.object({
    vi: z.string().trim().max(max, "tooLong"),
    en: z.string().trim().max(max, "tooLong"),
  });

const verificationToken = z
  .string()
  .trim()
  .max(100, "tooLong")
  .regex(/^[A-Za-z0-9_-]*$/, "verification");

const httpsUrl = z
  .string()
  .trim()
  .max(300, "tooLong")
  .refine((value) => value === "" || /^https:\/\/.+/.test(value), { message: "https" });

const titleTemplate = z
  .string()
  .trim()
  .min(1, "required")
  .max(80, "tooLong")
  .refine((value) => (value.match(/%s/g) ?? []).length === 1, { message: "template" });

const keywordString = z
  .string()
  .trim()
  .refine((value) => value.split(",").filter((item) => item.trim()).length <= 20, {
    message: "keywordCount",
  })
  .refine(
    (value) =>
      value
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean)
        .every((item) => item.length <= 50),
    { message: "keywordLength" },
  );

export const seoFooterFormSchema = z.object({
  meta: z.object({
    title: loc(70),
    title_template: titleTemplate,
    description: loc(200),
    keywords: z.object({ vi: keywordString, en: keywordString }),
    google_verification: verificationToken,
    bing_verification: verificationToken,
    allow_indexing: z.boolean(),
  }),
  open_graph: z.object({
    title: loc(100),
    description: loc(300),
    twitter_card: z.enum(["summary", "summary_large_image"]),
    image_file_id: z.union([z.uuid(), z.literal(""), z.null()]),
  }),
  public_footer: z.object({
    about: loc(500),
    column1_heading: loc(60),
    column2_heading: loc(60),
    copyright: loc(200),
    show_social: z.boolean(),
    social: z.object({ facebook_url: httpsUrl, zalo_url: httpsUrl }),
  }),
  dashboard_footer: z.object({
    sidebar_subtitle: loc(60),
    right_text: loc(120),
    copyright: loc(200),
    show_version: z.boolean(),
  }),
});

export type SeoFooterFormValues = z.infer<typeof seoFooterFormSchema>;

const str = (value: string | null | undefined) => value ?? "";
const locStr = (value: { vi: string | null; en: string | null } | null | undefined) => ({
  vi: str(value?.vi),
  en: str(value?.en),
});

/** Server settings → form values (null → "", keyword arrays → comma string). */
export function toFormValues(value: SeoFooterSettings): SeoFooterFormValues {
  return {
    meta: {
      title: locStr(value.meta.title),
      title_template: value.meta.title_template,
      description: locStr(value.meta.description),
      keywords: {
        vi: value.meta.keywords.vi.join(", "),
        en: value.meta.keywords.en.join(", "),
      },
      google_verification: str(value.meta.google_verification),
      bing_verification: str(value.meta.bing_verification),
      allow_indexing: value.meta.allow_indexing,
    },
    open_graph: {
      title: locStr(value.open_graph.title),
      description: locStr(value.open_graph.description),
      twitter_card: value.open_graph.twitter_card,
      image_file_id: value.open_graph.image_file_id ?? "",
    },
    public_footer: {
      about: locStr(value.public_footer.about),
      column1_heading: locStr(value.public_footer.column1_heading),
      column2_heading: locStr(value.public_footer.column2_heading),
      copyright: locStr(value.public_footer.copyright),
      show_social: value.public_footer.show_social,
      social: {
        facebook_url: str(value.public_footer.social.facebook_url),
        zalo_url: str(value.public_footer.social.zalo_url),
      },
    },
    dashboard_footer: {
      sidebar_subtitle: locStr(value.dashboard_footer.sidebar_subtitle),
      right_text: locStr(value.dashboard_footer.right_text),
      copyright: locStr(value.dashboard_footer.copyright),
      show_version: value.dashboard_footer.show_version,
    },
  };
}

const splitKeywords = (value: string) =>
  value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean)
    .slice(0, 20);

/** Form values → PUT body (keywords split; "" stays "" for BE null-normalize). */
export function toApiBody(
  values: SeoFooterFormValues,
  expectedUpdatedAt: string,
): SeoFooterSettings & { expected_updated_at: string } {
  return {
    meta: {
      ...values.meta,
      keywords: {
        vi: splitKeywords(values.meta.keywords.vi),
        en: splitKeywords(values.meta.keywords.en),
      },
    },
    open_graph: {
      ...values.open_graph,
      image_file_id: values.open_graph.image_file_id || null,
    },
    public_footer: values.public_footer,
    dashboard_footer: values.dashboard_footer,
    expected_updated_at: expectedUpdatedAt,
  };
}
