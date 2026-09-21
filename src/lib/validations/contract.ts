import { z } from "zod";

/**
 * Contract validation schemas
 */

export const contractCreateSchema = z.object({
  residentId: z.string().min(1, "Resident ID là bắt buộc"),
  contractNumber: z.string().min(1, "Vui lòng nhập mã hợp đồng"),
  contractName: z.string().optional(),
  contractTypeId: z.string().uuid("Loại hợp đồng không hợp lệ"),
  description: z.string().optional(),
  rentAmount: z.string().min(1, "Vui lòng nhập tiền thuê"),
  depositAmount: z.string().min(1, "Vui lòng nhập tiền cọc"),
  paymentDay: z.string().min(1, "Vui lòng nhập ngày thanh toán"),
  signedDate: z.string().min(1, "Vui lòng chọn ngày ký"),
  expiryDate: z.string().min(1, "Vui lòng chọn ngày hết hạn"),
  status: z
    .enum(["draft", "active", "expired", "cancelled", "terminated", "pending"])
    .optional(),
  files: z.array(z.instanceof(File)).optional(),
});

export const contractEditSchema = z.object({
  contractNumber: z.string().min(1, "Vui lòng nhập mã hợp đồng"),
  contractName: z.string().optional(),
  contractTypeId: z.string().uuid("Loại hợp đồng không hợp lệ"),
  description: z.string().optional(),
  rentAmount: z.string().optional(),
  depositAmount: z.string().optional(),
  paymentDay: z.string().optional(),
  signedDate: z.string().optional(),
  expiryDate: z.string().optional(),
  status: z
    .enum(["draft", "active", "expired", "cancelled", "terminated", "pending"])
    .optional(),
  isPrimary: z.boolean(),
});

export type ContractCreateFormValues = z.infer<typeof contractCreateSchema>;
export type ContractEditFormValues = z.infer<typeof contractEditSchema>;
