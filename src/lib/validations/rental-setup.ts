import { z } from "zod";

export const rentalSetupTypes = ["MULTI_FLOOR", "ROW_HOUSE", "WHOLE_HOUSE"] as const;

export const rentalSetupSchema = z
  .object({
    rentalModel: z.enum(rentalSetupTypes),
    name: z.string().trim().min(1, "Vui lòng nhập tên nơi cho thuê").max(200),
    addressLine: z.string().trim().min(1, "Vui lòng nhập địa chỉ").max(500),
    city: z.string().trim().min(1, "Vui lòng nhập tỉnh / thành phố").max(100),
    district: z.string().trim().min(1, "Vui lòng chọn quận / huyện").max(100),
    ward: z.string().trim().max(100).optional(),
    floorCount: z.number().int().min(2).max(30).optional(),
    roomsPerFloor: z.number().int().min(1).max(50).optional(),
    roomCount: z.number().int().min(1).max(100).optional(),
    roomAreaM2: z.number().positive("Diện tích phải lớn hơn 0").max(1000),
    roomCapacity: z.number().int().min(1).max(100),
    monthlyRent: z.number().min(0),
  })
  .superRefine((values, context) => {
    if (values.rentalModel === "MULTI_FLOOR") {
      if (!values.floorCount) {
        context.addIssue({
          code: "custom",
          path: ["floorCount"],
          message: "Vui lòng nhập số tầng",
        });
      }
      if (!values.roomsPerFloor) {
        context.addIssue({
          code: "custom",
          path: ["roomsPerFloor"],
          message: "Vui lòng nhập số phòng mỗi tầng",
        });
      }
      if ((values.floorCount ?? 0) * (values.roomsPerFloor ?? 0) > 100) {
        context.addIssue({
          code: "custom",
          path: ["roomsPerFloor"],
          message: "Mỗi lần thiết lập tối đa 100 phòng",
        });
      }
    }

    if (values.rentalModel === "ROW_HOUSE" && !values.roomCount) {
      context.addIssue({
        code: "custom",
        path: ["roomCount"],
        message: "Vui lòng nhập số phòng trong dãy",
      });
    }
  });

export type RentalSetupFormValues = z.infer<typeof rentalSetupSchema>;
export type RentalSetupType = RentalSetupFormValues["rentalModel"];
