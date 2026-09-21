import { z } from "zod";

/**
 * Room validation schemas
 */

export const roomCreateSchema = z.object({
  buildingId: z.string().min(1, "Vui lòng chọn tòa nhà"),
  apartmentId: z.string().min(1, "Vui lòng chọn căn hộ"),
  name: z.string().min(1, "Vui lòng nhập tên phòng"),
  code: z.string().min(1, "Vui lòng nhập mã phòng"),
  floor: z.number().optional(),
  status: z.enum(["active", "inactive"]),
});

export const roomEditSchema = z.object({
  buildingId: z.string().min(1, "Vui lòng chọn tòa nhà"),
  apartmentId: z.string().min(1, "Vui lòng chọn căn hộ"),
  name: z.string().min(1, "Vui lòng nhập tên phòng"),
  code: z.string().min(1, "Vui lòng nhập mã phòng"),
  floor: z.number().optional(),
  status: z.enum(["active", "inactive"]),
});

export type RoomCreateFormValues = z.infer<typeof roomCreateSchema>;
export type RoomEditFormValues = z.infer<typeof roomEditSchema>;
