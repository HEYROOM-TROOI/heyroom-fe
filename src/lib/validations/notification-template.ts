import { z } from "zod";
import {
  NotificationTemplateType,
  NotificationTemplateChannel,
  NotificationTemplateStatus,
} from "@/api/models";

/**
 * Notification-template validation schema as a locale factory (FE-I18N-01):
 * forms pass `useLocale()` so messages follow the page language. The `vi`
 * wording below is the source of truth.
 */
const VI = {
  codeMin: "Mã tối thiểu 3 ký tự",
  nameRequired: "Vui lòng nhập tên mẫu",
  contentRequired: "Vui lòng nhập nội dung",
} as const;

const EN: Record<keyof typeof VI, string> = {
  codeMin: "Code must be at least 3 characters",
  nameRequired: "Enter a template name",
  contentRequired: "Enter the template content",
};

const MESSAGES = { vi: VI, en: EN } as const;

export function createNotificationTemplateSchema(locale: "vi" | "en" = "vi") {
  const t = (key: keyof typeof VI) => MESSAGES[locale][key];
  return z.object({
    code: z.string().min(3, t("codeMin")).max(50).optional().or(z.literal("")),
    name: z.string().min(1, t("nameRequired")).max(255),
    type: z.nativeEnum(NotificationTemplateType),
    channel: z.nativeEnum(NotificationTemplateChannel),
    content: z.string().min(1, t("contentRequired")),
    subject: z.string().max(500).optional().or(z.literal("")),
    description: z.string().optional().or(z.literal("")),
    variables: z.string().optional().or(z.literal("")),
    status: z.nativeEnum(NotificationTemplateStatus).optional(),
  });
}

export type NotificationTemplateFormValues = z.infer<
  ReturnType<typeof createNotificationTemplateSchema>
>;

/** Static `vi` fallback kept for unconverted imports; forms should use the factory. */
export const notificationTemplateSchema = createNotificationTemplateSchema();
