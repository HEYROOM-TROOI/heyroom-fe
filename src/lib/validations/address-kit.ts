import { z } from "zod";

const administrativeUnitSchema = z.object({
  code: z.string().min(1),
  name: z.string().min(1),
  englishName: z.string(),
  administrativeLevel: z.string(),
  decree: z.string(),
});

export const addressKitProvincesSchema = z.object({
  requestId: z.string(),
  provinces: z.array(administrativeUnitSchema),
});

export const addressKitCommunesSchema = z.object({
  requestId: z.string(),
  communes: z.array(
    administrativeUnitSchema.extend({
      provinceCode: z.string().min(1),
      provinceName: z.string().min(1),
    }),
  ),
});

export const addressKitProvinceListSchema = addressKitProvincesSchema.shape.provinces;
export const addressKitCommuneListSchema = addressKitCommunesSchema.shape.communes;

export type AddressKitProvince = z.infer<
  typeof addressKitProvincesSchema
>["provinces"][number];
export type AddressKitCommune = z.infer<typeof addressKitCommunesSchema>["communes"][number];
