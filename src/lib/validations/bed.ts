import { z } from "zod";

const status = z.enum(["AVAILABLE", "RESERVED", "OCCUPIED", "MAINTENANCE"]);

export const bedCreateSchema = z.object({
  roomId: z.string().uuid("Vui lòng chọn phòng"),
  name: z.string().trim().min(1, "Vui lòng nhập tên giường").max(200),
  status,
});

export const bedEditSchema = bedCreateSchema.extend({ code: z.string().min(1) });

export type BedCreateFormValues = z.infer<typeof bedCreateSchema>;
export type BedEditFormValues = z.infer<typeof bedEditSchema>;
