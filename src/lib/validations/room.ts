import { z } from "zod";
const status = z.enum(["VACANT", "RESERVED", "OCCUPIED", "MAINTENANCE"]);
export const roomCreateSchema = z.object({
  propertyId: z.string().uuid("Vui lòng chọn tài sản"),
  buildingId: z.string().uuid("Tòa nhà không hợp lệ").optional(),
  name: z.string().trim().min(1, "Vui lòng nhập tên phòng").max(200),
  code: z.string().trim().min(1, "Vui lòng nhập mã phòng").max(50),
  floor: z.number().int().min(-10).max(300).nullable().optional(),
  areaM2: z.number().positive().nullable().optional(),
  capacity: z.number().int().min(1).max(100),
  monthlyRent: z.number().min(0),
  status,
  publicVisibility: z.enum(["PRIVATE", "PUBLIC"]),
});
export const roomEditSchema = roomCreateSchema.omit({ propertyId: true });
export type RoomCreateFormValues = z.infer<typeof roomCreateSchema>;
export type RoomEditFormValues = z.infer<typeof roomEditSchema>;
