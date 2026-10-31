import { z } from "zod";

/**
 * Bill validation schemas as factories (FE-I18N-01 §5.3.5): `vi` wording is
 * the source of truth, `en` mirrors it key-for-key. Static `vi` exports stay
 * for unconverted imports; forms should use the factories with `useLocale()`.
 */

const VI = {
  feeNameRequired: "Vui lòng nhập tên khoản",
  feeNameMax: "Tên khoản tối đa 255 ký tự",
  quantityNumber: "Số lượng phải là số",
  quantityMin: "Số lượng phải >= 1",
  unitPriceNumber: "Đơn giá phải là số",
  unitPriceMin: "Đơn giá không được âm",
  roomRequired: "Vui lòng chọn phòng",
  residentRequired: "Vui lòng chọn cư dân",
  periodFormat: "Kỳ thanh toán phải là yyyy-mm",
  dueDateRequired: "Vui lòng chọn hạn thanh toán",
  methodMax: "Phương thức tối đa 50 ký tự",
  itemsMin: "Phải có ít nhất 1 khoản phí",
  totalMin: "Tổng tiền không được âm",
} as const;

const EN: Record<keyof typeof VI, string> = {
  feeNameRequired: "Please enter the fee item name",
  feeNameMax: "Fee item name is limited to 255 characters",
  quantityNumber: "Quantity must be a number",
  quantityMin: "Quantity must be >= 1",
  unitPriceNumber: "Unit price must be a number",
  unitPriceMin: "Unit price cannot be negative",
  roomRequired: "Please select a room",
  residentRequired: "Please select a resident",
  periodFormat: "Billing period must be yyyy-mm",
  dueDateRequired: "Please select a due date",
  methodMax: "Payment method is limited to 50 characters",
  itemsMin: "At least 1 fee item is required",
  totalMin: "Total cannot be negative",
};

type MessageMap = Record<keyof typeof VI, string>;

function messages(locale: "vi" | "en" = "vi"): MessageMap {
  return locale === "en" ? EN : VI;
}

export function createBillItemSchema(locale: "vi" | "en" = "vi") {
  const m = messages(locale);
  return z.object({
    fee_name: z.string().min(1, m.feeNameRequired).max(255, m.feeNameMax),
    quantity: z.number({ error: m.quantityNumber }).min(1, m.quantityMin),
    unit_price: z.number({ error: m.unitPriceNumber }).min(0, m.unitPriceMin),
  });
}

export function createBillCreateSchema(locale: "vi" | "en" = "vi") {
  const m = messages(locale);
  return z.object({
    room_id: z.uuid(m.roomRequired),
    resident_id: z.uuid(m.residentRequired),
    billing_period: z.string().regex(/^\d{4}-\d{2}$/, m.periodFormat),
    due_date: z.string().min(1, m.dueDateRequired),
    payment_method: z.string().max(50, m.methodMax).optional(),
    notes: z.string().optional(),
    status: z.enum(["draft", "pending", "paid", "overdue"]),
    bill_items: z.array(createBillItemSchema(locale)).min(1, m.itemsMin),
  });
}

export function createBillEditSchema(locale: "vi" | "en" = "vi") {
  const m = messages(locale);
  return z.object({
    room_id: z.uuid(m.roomRequired),
    resident_id: z.uuid(m.residentRequired),
    billing_period: z.string().regex(/^\d{4}-\d{2}$/, m.periodFormat),
    due_date: z.string().min(1, m.dueDateRequired),
    payment_method: z.string().max(50).optional(),
    notes: z.string().optional(),
    total_amount: z.number().min(0, m.totalMin),
    status: z.enum(["draft", "pending", "paid", "overdue"]),
  });
}

export type BillCreateFormValues = z.infer<ReturnType<typeof createBillCreateSchema>>;
export type BillEditFormValues = z.infer<ReturnType<typeof createBillEditSchema>>;

/** Static `vi` fallbacks kept for non-converted imports; forms should use the factories. */
export const billItemSchema = createBillItemSchema();
export const billCreateSchema = createBillCreateSchema();
export const billEditSchema = createBillEditSchema();
