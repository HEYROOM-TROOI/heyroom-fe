import { z } from "zod";

/**
 * Bill validation schemas
 */

const billItemSchema = z.object({
  fee_name: z
    .string()
    .min(1, "Vui lòng nhập tên khoản")
    .max(255, "Tên khoản tối đa 255 ký tự"),
  quantity: z.number({ error: "Số lượng phải là số" }).min(1, "Số lượng phải >= 1"),
  unit_price: z.number({ error: "Đơn giá phải là số" }).min(0, "Đơn giá không được âm"),
});

export const billCreateSchema = z.object({
  room_id: z.uuid("Vui lòng chọn phòng"),
  resident_id: z.uuid("Vui lòng chọn cư dân"),
  billing_period: z.string().regex(/^\d{4}-\d{2}$/, "Kỳ thanh toán phải là yyyy-mm"),
  due_date: z.string().min(1, "Vui lòng chọn hạn thanh toán"),
  payment_method: z.string().max(50, "Phương thức tối đa 50 ký tự").optional(),
  notes: z.string().optional(),
  status: z.enum(["draft", "pending", "paid", "overdue"]),
  bill_items: z.array(billItemSchema).min(1, "Phải có ít nhất 1 khoản phí"),
});

export const billEditSchema = z.object({
  room_id: z.uuid("Vui lòng chọn phòng"),
  resident_id: z.uuid("Vui lòng chọn cư dân"),
  billing_period: z.string().regex(/^\d{4}-\d{2}$/, "Kỳ thanh toán phải là yyyy-mm"),
  due_date: z.string().min(1, "Vui lòng chọn hạn thanh toán"),
  payment_method: z.string().max(50).optional(),
  notes: z.string().optional(),
  total_amount: z.number().min(0, "Tổng tiền không được âm"),
  status: z.enum(["draft", "pending", "paid", "overdue"]),
});

export type BillCreateFormValues = z.infer<typeof billCreateSchema>;
export type BillEditFormValues = z.infer<typeof billEditSchema>;
