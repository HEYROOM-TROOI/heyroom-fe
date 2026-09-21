import { z } from "zod";

/**
 * Apartment validation schemas
 */

export const apartmentCreateSchema = z.object({
  buildingId: z.string().min(1, "Vui lòng chọn tòa nhà"),
  name: z.string().min(1, "Vui lòng nhập tên căn hộ"),
  code: z.string().min(1, "Vui lòng nhập mã căn hộ"),
  floor: z.number().optional(),
  status: z.enum(["active", "inactive"]),
});

export const apartmentEditSchema = z.object({
  buildingId: z.string().min(1, "Vui lòng chọn tòa nhà"),
  name: z.string().min(1, "Vui lòng nhập tên căn hộ"),
  code: z.string().min(1, "Vui lòng nhập mã căn hộ"),
  floor: z.number().optional(),
  status: z.enum(["active", "inactive"]),
});

export type ApartmentCreateFormValues = z.infer<typeof apartmentCreateSchema>;
export type ApartmentEditFormValues = z.infer<typeof apartmentEditSchema>;
