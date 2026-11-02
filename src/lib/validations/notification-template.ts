import { z } from "zod";

/**
 * Notification-template validation schema as a locale factory (FE-I18N-01):
 * forms pass `useLocale()` so messages follow the page language. The `vi`
 * wording below is the source of truth.
 *
 * Task 43 §3.2: template type matches the BE notification_type allow-list and
 * channel is restricted to the active campaign channels (in_app | push).
 */
const NOTIFICATION_TEMPLATE_TYPES = [
  "system_alert",
  "security_alert",
  "billing",
  "payment",
  "contract",
  "incident",
  "announcement",
  "reminder",
] as const;

const NOTIFICATION_TEMPLATE_CHANNELS = ["in_app", "push"] as const;

const VI = {
  codeMin: "Mã tối thiểu 3 ký tự",
  codeFormat: "Mã chỉ gồm CHỮ_HOA, số và dấu gạch dưới",
  nameRequired: "Vui lòng nhập tên mẫu",
  contentRequired: "Vui lòng nhập nội dung",
} as const;

const EN: Record<keyof typeof VI, string> = {
  codeMin: "Code must be at least 3 characters",
  codeFormat: "Code accepts UPPER_SNAKE_CASE letters, digits and underscore only",
  nameRequired: "Enter a template name",
  contentRequired: "Enter the template content",
};

const MESSAGES = { vi: VI, en: EN } as const;

export function createNotificationTemplateSchema(locale: "vi" | "en" = "vi") {
  const t = (key: keyof typeof VI) => MESSAGES[locale][key];
  return z.object({
    code: z
      .string()
      .trim()
      .min(3, t("codeMin"))
      .max(80)
      .refine((value) => /^[A-Z0-9_]+$/.test(value), t("codeFormat")),
    name: z.string().min(1, t("nameRequired")).max(255),
    type: z.enum(NOTIFICATION_TEMPLATE_TYPES),
    channel: z.enum(NOTIFICATION_TEMPLATE_CHANNELS),
    content: z.string().min(1, t("contentRequired")),
    subject: z.string().max(500).optional().or(z.literal("")),
    description: z.string().optional().or(z.literal("")),
    variables: z.string().optional().or(z.literal("")),
    status: z.enum(["DRAFT", "ACTIVE", "INACTIVE"]).optional(),
  });
}

export type NotificationTemplateFormValues = z.infer<
  ReturnType<typeof createNotificationTemplateSchema>
>;

/** Static `vi` fallback kept for unconverted imports; forms should use the factory. */
export const notificationTemplateSchema = createNotificationTemplateSchema();
