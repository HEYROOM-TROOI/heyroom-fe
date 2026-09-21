import { z } from "zod";

/**
 * Building validation schemas
 */

export const buildingCreateSchema = z.object({
  name: z.string().min(1, "Vui lòng nhập tên tòa nhà"),
  code: z.string().min(1, "Vui lòng nhập mã tòa nhà"),
  address: z.string().optional(),
  description: z.string().optional(),
  status: z.enum(["active", "inactive"]),
});

export const buildingEditSchema = z.object({
  name: z.string().min(1, "Vui lòng nhập tên tòa nhà"),
  code: z.string().min(1, "Vui lòng nhập mã tòa nhà"),
  address: z.string().optional(),
  description: z.string().optional(),
  status: z.enum(["active", "inactive"]),
});

export type BuildingCreateFormValues = z.infer<typeof buildingCreateSchema>;
export type BuildingEditFormValues = z.infer<typeof buildingEditSchema>;
