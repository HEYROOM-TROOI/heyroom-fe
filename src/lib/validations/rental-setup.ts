import { z } from "zod";

export const rentalSetupTypes = ["MULTI_FLOOR", "ROW_HOUSE", "WHOLE_HOUSE"] as const;

export const rentalSetupSchema = z
  .object({
    rentalModel: z.enum(rentalSetupTypes),
    name: z.string().trim().min(1, "Vui lòng nhập tên nơi cho thuê").max(200),
    addressLine: z.string().trim().min(1, "Vui lòng nhập địa chỉ").max(500),
    city: z.string().trim().min(1, "Vui lòng nhập tỉnh / thành phố").max(100),
    district: z.string().trim().max(100).optional(),
    ward: z.string().trim().min(1, "Vui lòng chọn phường / xã").max(100),
    latitude: z.number().min(-90).max(90).optional(),
    longitude: z.number().min(-180).max(180).optional(),
    floorCount: z.number().int().min(2).max(30).optional(),
    roomCountsByFloor: z.array(z.number().int().min(1).max(50)).max(30).optional(),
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
      if (values.roomCountsByFloor?.length !== values.floorCount) {
        context.addIssue({
          code: "custom",
          path: ["roomCountsByFloor"],
          message: "Vui lòng nhập số phòng cho từng tầng",
        });
      }
      const totalRooms =
        values.roomCountsByFloor?.reduce((total, count) => total + count, 0) ?? 0;
      if (totalRooms > 100) {
        context.addIssue({
          code: "custom",
          path: ["roomCountsByFloor"],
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
