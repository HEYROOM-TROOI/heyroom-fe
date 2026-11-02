import { z } from "zod";

/**
 * Task 43 §7.1 — notification composer validation. Schedule input is a
 * `datetime-local` string interpreted in Asia/Ho_Chi_Minh (+07), validated to
 * be in the future; the server re-validates and stores UTC.
 */
const NOTIFICATION_TYPES = [
  "system_alert",
  "security_alert",
  "billing",
  "payment",
  "contract",
  "incident",
  "announcement",
  "reminder",
] as const;

const MESSAGES = {
  vi: {
    titleRequired: "Tiêu đề là bắt buộc",
    titleMax: "Tiêu đề tối đa 255 ký tự",
    bodyRequired: "Nội dung là bắt buộc",
    bodyMax: "Nội dung tối đa 5000 ký tự",
    propertyRequired: "Chọn khu nhà trước khi gửi",
    buildingRequired: "Chọn tòa nhà",
    roomRequired: "Chọn phòng",
    residentRequired: "Chọn cư dân",
    channelRequired: "Chọn ít nhất một kênh (In-app hoặc Push)",
    scheduleRequired: "Chọn thời gian gửi",
    scheduleFuture: "Thời gian gửi phải ở tương lai",
    deepLinkInvalid: "Deep link phải là đường dẫn nội bộ bắt đầu bằng /",
    rolesRequired: "Chọn ít nhất một nhóm vai trò người nhận",
  },
  en: {
    titleRequired: "Title is required",
    titleMax: "Title is limited to 255 characters",
    bodyRequired: "Body is required",
    bodyMax: "Body is limited to 5000 characters",
    propertyRequired: "Select a property before sending",
    buildingRequired: "Select a building",
    roomRequired: "Select a room",
    residentRequired: "Select a resident",
    channelRequired: "Pick at least one channel (In-app or Push)",
    scheduleRequired: "Pick a schedule time",
    scheduleFuture: "Schedule time must be in the future",
    deepLinkInvalid: "Deep link must be an internal path starting with /",
    rolesRequired: "Pick at least one recipient role cohort",
  },
} as const;

export type NotificationFormLocale = "vi" | "en";

export const createNotificationSchema = (locale: NotificationFormLocale = "vi") => {
  const m = MESSAGES[locale];
  return z
    .object({
      title: z.string().trim().min(1, m.titleRequired).max(255, m.titleMax),
      body: z.string().trim().min(1, m.bodyRequired).max(5000, m.bodyMax),
      type: z.enum(NOTIFICATION_TYPES),
      property_id: z.string().min(1, m.propertyRequired),
      audience_type: z.enum(["all", "building", "room", "individual"]),
      building_id: z.string().optional(),
      room_id: z.string().optional(),
      resident_id: z.string().optional(),
      channels: z.object({ in_app: z.boolean(), push: z.boolean() }),
      schedule_mode: z.enum(["now", "schedule"]),
      scheduled_at: z.string().optional(),
      priority: z.enum(["normal", "high"]),
      deep_link: z.string().optional(),
    })
    .superRefine((value, ctx) => {
      if (!value.channels.in_app && !value.channels.push) {
        ctx.addIssue({ code: "custom", path: ["channels"], message: m.channelRequired });
      }
      if (value.audience_type === "building" && !value.building_id) {
        ctx.addIssue({ code: "custom", path: ["building_id"], message: m.buildingRequired });
      }
      if (value.audience_type === "room" && !value.room_id) {
        ctx.addIssue({ code: "custom", path: ["room_id"], message: m.roomRequired });
      }
      if (value.audience_type === "individual" && !value.resident_id) {
        ctx.addIssue({ code: "custom", path: ["resident_id"], message: m.residentRequired });
      }
      if (value.schedule_mode === "schedule") {
        if (!value.scheduled_at) {
          ctx.addIssue({
            code: "custom",
            path: ["scheduled_at"],
            message: m.scheduleRequired,
          });
        } else {
          // datetime-local is wall-clock in Asia/Ho_Chi_Minh for HeyRoom users.
          const at = new Date(`${value.scheduled_at}:00+07:00`);
          if (Number.isNaN(at.getTime()) || at.getTime() <= Date.now()) {
            ctx.addIssue({
              code: "custom",
              path: ["scheduled_at"],
              message: m.scheduleFuture,
            });
          }
        }
      }
      if (value.deep_link && value.deep_link.trim()) {
        const link = value.deep_link.trim();
        if (!/^\/(?!\/)[A-Za-z0-9\-._~!$&'()*+,;=:@/?%#]*$/.test(link)) {
          ctx.addIssue({ code: "custom", path: ["deep_link"], message: m.deepLinkInvalid });
        }
      }
    });
};

export type CreateNotificationFormValues = z.infer<
  ReturnType<typeof createNotificationSchema>
>;

/**
 * Task 45 §4.1 — platform (Admin) composer. Audience is role cohorts of the
 * whole platform; admin is selectable explicitly but defaults off so admins
 * never broadcast to themselves by accident.
 */
export const PLATFORM_ROLES = ["owner", "staff", "tenant", "admin"] as const;

export const platformNotificationSchema = (locale: NotificationFormLocale = "vi") => {
  const m = MESSAGES[locale];
  return z
    .object({
      title: z.string().trim().min(1, m.titleRequired).max(255, m.titleMax),
      body: z.string().trim().min(1, m.bodyRequired).max(5000, m.bodyMax),
      type: z.enum(NOTIFICATION_TYPES),
      roles: z.array(z.enum(PLATFORM_ROLES)),
      channels: z.object({ in_app: z.boolean(), push: z.boolean() }),
      schedule_mode: z.enum(["now", "schedule"]),
      scheduled_at: z.string().optional(),
      priority: z.enum(["normal", "high"]),
      deep_link: z.string().optional(),
    })
    .superRefine((value, ctx) => {
      if (value.roles.length === 0) {
        ctx.addIssue({ code: "custom", path: ["roles"], message: m.rolesRequired });
      }
      if (!value.channels.in_app && !value.channels.push) {
        ctx.addIssue({ code: "custom", path: ["channels"], message: m.channelRequired });
      }
      if (value.schedule_mode === "schedule") {
        if (!value.scheduled_at) {
          ctx.addIssue({
            code: "custom",
            path: ["scheduled_at"],
            message: m.scheduleRequired,
          });
        } else {
          const at = new Date(`${value.scheduled_at}:00+07:00`);
          if (Number.isNaN(at.getTime()) || at.getTime() <= Date.now()) {
            ctx.addIssue({
              code: "custom",
              path: ["scheduled_at"],
              message: m.scheduleFuture,
            });
          }
        }
      }
      if (value.deep_link && value.deep_link.trim()) {
        const link = value.deep_link.trim();
        if (!/^\/(?!\/)[A-Za-z0-9\-._~!$&'()*+,;=:@/?%#]*$/.test(link)) {
          ctx.addIssue({ code: "custom", path: ["deep_link"], message: m.deepLinkInvalid });
        }
      }
    });
};

export type PlatformNotificationFormValues = z.infer<
  ReturnType<typeof platformNotificationSchema>
>;
