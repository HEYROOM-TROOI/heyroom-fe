import { z } from "zod";

/**
 * Tenant/Resident validation schemas
 */

export const tenantCreateSchema = z.object({
  fullName: z.string().min(1, "Vui lòng nhập họ tên").max(200),
  email: z.string().email("Email không hợp lệ").max(255).optional().or(z.literal("")),
  phone: z.string().min(1, "Vui lòng nhập số điện thoại").max(25),
  nationalId: z.string().min(1, "Vui lòng nhập CCCD/CMND").max(50),
  dateOfBirth: z.string().optional(),
  nationality: z.string().max(100).optional(),
  job: z.string().max(255).optional(),
  moveInAt: z.string().optional(),
  emergencyContactName: z.string().max(200).optional(),
  emergencyContactPhone: z.string().max(25).optional(),
  emergencyContactRelationship: z.string().max(100).optional(),
  buildingId: z.string().optional(),
  apartmentId: z.string().optional(),
  roomId: z.string().optional(),
  bedIds: z.array(z.string()).min(1, "Vui lòng chọn ít nhất một giường"),
});

export const tenantEditSchema = z.object({
  user_id: z.string().optional().nullable(),
  full_name: z.string().min(1, "Họ và tên là bắt buộc"),
  email: z.string().email("Email không hợp lệ").optional().or(z.literal("")).nullable(),
  phone: z.string().max(25).optional().nullable(),
  id_number: z.string().max(50).optional().nullable(),
  date_of_birth: z.string().optional().nullable(),
  gender: z.string().max(20).optional().nullable(),
  emergency_contact_name: z.string().optional().nullable(),
  emergency_contact_phone: z.string().optional().nullable(),
  emergency_contact_relation: z.string().optional().nullable(),
  status: z.enum(["ACTIVE", "INACTIVE", "PENDING_INVITE", "MOVED_OUT", "ARCHIVED"]),
  version: z.number(),
});

export type TenantCreateFormValues = z.infer<typeof tenantCreateSchema>;
export type TenantEditFormValues = z.infer<typeof tenantEditSchema>;
