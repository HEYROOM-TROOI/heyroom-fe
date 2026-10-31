import { z } from "zod";

/**
 * Rental setup validation schema as a factory (FE-I18N-01 §5.3.5): `vi`
 * wording is the source of truth, `en` mirrors it key-for-key. The static
 * `vi` export stays for unconverted imports; forms should use the factory
 * with `useLocale()`.
 */

export const rentalSetupTypes = ["MULTI_FLOOR", "ROW_HOUSE", "WHOLE_HOUSE"] as const;

const VI = {
  nameRequired: "Vui lòng nhập tên nơi cho thuê",
  addressRequired: "Vui lòng nhập địa chỉ",
  cityRequired: "Vui lòng nhập tỉnh / thành phố",
  wardRequired: "Vui lòng chọn phường / xã",
  areaPositive: "Diện tích phải lớn hơn 0",
  floorCountRequired: "Vui lòng nhập số tầng",
  roomCountsRequired: "Vui lòng nhập số phòng cho từng tầng",
  maxRooms: "Mỗi lần thiết lập tối đa 100 phòng",
  roomCountRequired: "Vui lòng nhập số phòng trong dãy",
} as const;

const EN: Record<keyof typeof VI, string> = {
  nameRequired: "Please enter the rental property name",
  addressRequired: "Please enter the address",
  cityRequired: "Please enter the province / city",
  wardRequired: "Please select the ward",
  areaPositive: "Area must be greater than 0",
  floorCountRequired: "Please enter the number of floors",
  roomCountsRequired: "Please enter the room count for each floor",
  maxRooms: "Each setup allows at most 100 rooms",
  roomCountRequired: "Please enter the number of rooms in the row",
};

function messages(locale: "vi" | "en" = "vi"): Record<keyof typeof VI, string> {
  return locale === "en" ? EN : VI;
}

export function createRentalSetupSchema(locale: "vi" | "en" = "vi") {
  const m = messages(locale);
  return z
    .object({
      rentalModel: z.enum(rentalSetupTypes),
      name: z.string().trim().min(1, m.nameRequired).max(200),
      addressLine: z.string().trim().min(1, m.addressRequired).max(500),
      city: z.string().trim().min(1, m.cityRequired).max(100),
      district: z.string().trim().max(100).optional(),
      ward: z.string().trim().min(1, m.wardRequired).max(100),
      latitude: z.number().min(-90).max(90).optional(),
      longitude: z.number().min(-180).max(180).optional(),
      floorCount: z.number().int().min(2).max(30).optional(),
      roomCountsByFloor: z.array(z.number().int().min(1).max(50)).max(30).optional(),
      roomCount: z.number().int().min(1).max(100).optional(),
      roomAreaM2: z.number().positive(m.areaPositive).max(1000),
      roomCapacity: z.number().int().min(1).max(100),
      monthlyRent: z.number().min(0),
    })
    .superRefine((values, context) => {
      if (values.rentalModel === "MULTI_FLOOR") {
        if (!values.floorCount) {
          context.addIssue({
            code: "custom",
            path: ["floorCount"],
            message: m.floorCountRequired,
          });
        }
        if (values.roomCountsByFloor?.length !== values.floorCount) {
          context.addIssue({
            code: "custom",
            path: ["roomCountsByFloor"],
            message: m.roomCountsRequired,
          });
        }
        const totalRooms =
          values.roomCountsByFloor?.reduce((total, count) => total + count, 0) ?? 0;
        if (totalRooms > 100) {
          context.addIssue({
            code: "custom",
            path: ["roomCountsByFloor"],
            message: m.maxRooms,
          });
        }
      }

      if (values.rentalModel === "ROW_HOUSE" && !values.roomCount) {
        context.addIssue({
          code: "custom",
          path: ["roomCount"],
          message: m.roomCountRequired,
        });
      }
    });
}

export type RentalSetupFormValues = z.infer<ReturnType<typeof createRentalSetupSchema>>;
export type RentalSetupType = RentalSetupFormValues["rentalModel"];

/** Static `vi` fallback kept for non-converted imports; forms should use the factory. */
export const rentalSetupSchema = createRentalSetupSchema();
