import { z } from "zod";
import {
  NotificationTemplateType,
  NotificationTemplateChannel,
  NotificationTemplateStatus,
} from "@/api/models";

export const notificationTemplateSchema = z.object({
  code: z.string().min(3, "Mã tối thiểu 3 ký tự").max(50).optional().or(z.literal("")),
  name: z.string().min(1, "Vui lòng nhập tên mẫu").max(255),
  type: z.nativeEnum(NotificationTemplateType),
  channel: z.nativeEnum(NotificationTemplateChannel),
  content: z.string().min(1, "Vui lòng nhập nội dung"),
  subject: z.string().max(500).optional().or(z.literal("")),
  description: z.string().optional().or(z.literal("")),
  variables: z.string().optional().or(z.literal("")),
  status: z.nativeEnum(NotificationTemplateStatus).optional(),
});

export type NotificationTemplateFormValues = z.infer<typeof notificationTemplateSchema>;
