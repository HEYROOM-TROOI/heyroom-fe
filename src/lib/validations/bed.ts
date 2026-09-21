import { z } from "zod";

/**
 * Bed validation schemas
 */

export const bedCreateSchema = z.object({
  buildingId: z.string().min(1, "Vui lòng chọn tòa nhà"),
  apartmentId: z.string().min(1, "Vui lòng chọn căn hộ"),
  roomId: z.string().min(1, "Vui lòng chọn phòng"),
  name: z.string().min(1, "Vui lòng nhập tên giường"),
  code: z.string().min(1, "Vui lòng nhập mã giường"),
  status: z.enum(["active", "inactive"]),
});

export const bedEditSchema = z.object({
  buildingId: z.string().min(1, "Vui lòng chọn tòa nhà"),
  apartmentId: z.string().min(1, "Vui lòng chọn căn hộ"),
  roomId: z.string().min(1, "Vui lòng chọn phòng"),
  name: z.string().min(1, "Vui lòng nhập tên giường"),
  code: z.string().min(1, "Vui lòng nhập mã giường"),
  status: z.enum(["active", "inactive"]),
});

export type BedCreateFormValues = z.infer<typeof bedCreateSchema>;
export type BedEditFormValues = z.infer<typeof bedEditSchema>;
