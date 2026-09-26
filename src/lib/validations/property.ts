import { z } from "zod";
export const propertyCreateSchema = z.object({
  name: z.string().trim().min(1, "Vui lòng nhập tên tài sản").max(200),
  code: z.string().trim().min(1, "Vui lòng nhập mã tài sản").max(50),
  propertyType: z.enum(["HOUSE", "MINI_APARTMENT", "DORM", "OTHER"]),
  addressLine: z.string().trim().min(1, "Vui lòng nhập địa chỉ").max(500),
  city: z.string().trim().min(1, "Vui lòng nhập thành phố").max(100),
  district: z.string().max(100).nullable().optional(),
  ward: z.string().max(100).nullable().optional(),
  latitude: z.number().min(-90).max(90).nullable().optional(),
  longitude: z.number().min(-180).max(180).nullable().optional(),
  status: z.enum(["ACTIVE", "INACTIVE", "ARCHIVED"]),
});
export const propertyEditSchema = propertyCreateSchema;
export type PropertyCreateFormValues = z.infer<typeof propertyCreateSchema>;
export type PropertyEditFormValues = z.infer<typeof propertyEditSchema>;
