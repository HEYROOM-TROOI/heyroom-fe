import { z } from "zod";

const status = z.enum(["ACTIVE", "INACTIVE", "ARCHIVED"]);

export const buildingCreateSchema = z.object({
  propertyId: z.string().uuid("Vui lòng chọn tài sản"),
  name: z.string().trim().min(1, "Vui lòng nhập tên tòa nhà").max(200),
  code: z.string().trim().min(1, "Vui lòng nhập mã tòa nhà").max(50),
  floorCount: z.number().int().min(1).max(300).nullable().optional(),
  addressOverride: z.string().max(500).nullable().optional(),
  status,
});
export const buildingEditSchema = buildingCreateSchema.omit({ propertyId: true });
export type BuildingCreateFormValues = z.infer<typeof buildingCreateSchema>;
export type BuildingEditFormValues = z.infer<typeof buildingEditSchema>;
