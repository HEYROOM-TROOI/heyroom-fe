import { z } from "zod";

const status = z.enum(["AVAILABLE", "RESERVED", "OCCUPIED", "MAINTENANCE"]);

export const bedCreateSchema = z.object({
  roomId: z.string().uuid("Vui lòng chọn phòng"),
  name: z.string().trim().min(1, "Vui lòng nhập tên giường").max(200),
  code: z.string().trim().min(1, "Vui lòng nhập mã giường").max(50),
  status,
});

export const bedEditSchema = bedCreateSchema;

export type BedCreateFormValues = z.infer<typeof bedCreateSchema>;
export type BedEditFormValues = z.infer<typeof bedEditSchema>;
