import { z } from "zod";

/**
 * Contract validation schemas as factories (FE-I18N-01 §5.3.5):
 * `vi` wording is the source of truth; forms pass the current locale so
 * messages follow the page language.
 */

type Locale = "vi" | "en";

const VI = {
  residentIdRequired: "Resident ID là bắt buộc",
  contractNumberRequired: "Vui lòng nhập mã hợp đồng",
  contractTypeInvalid: "Loại hợp đồng không hợp lệ",
  rentRequired: "Vui lòng nhập tiền thuê",
  depositRequired: "Vui lòng nhập tiền cọc",
  paymentDayRequired: "Vui lòng nhập ngày thanh toán",
  signedDateRequired: "Vui lòng chọn ngày ký",
  expiryDateRequired: "Vui lòng chọn ngày hết hạn",
} as const;

const EN: Record<keyof typeof VI, string> = {
  residentIdRequired: "Resident ID is required",
  contractNumberRequired: "Please enter the contract number",
  contractTypeInvalid: "Invalid contract type",
  rentRequired: "Please enter the rent amount",
  depositRequired: "Please enter the deposit amount",
  paymentDayRequired: "Please enter the payment day",
  signedDateRequired: "Please select the signed date",
  expiryDateRequired: "Please select the expiry date",
};

function message(locale: Locale, key: keyof typeof VI): string {
  return (locale === "en" ? EN : VI)[key];
}

export function createContractCreateSchema(locale: Locale = "vi") {
  return z.object({
    residentId: z.string().min(1, message(locale, "residentIdRequired")),
    contractNumber: z.string().min(1, message(locale, "contractNumberRequired")),
    contractName: z.string().optional(),
    contractTypeId: z.string().uuid(message(locale, "contractTypeInvalid")),
    description: z.string().optional(),
    rentAmount: z.string().min(1, message(locale, "rentRequired")),
    depositAmount: z.string().min(1, message(locale, "depositRequired")),
    paymentDay: z.string().min(1, message(locale, "paymentDayRequired")),
    signedDate: z.string().min(1, message(locale, "signedDateRequired")),
    expiryDate: z.string().min(1, message(locale, "expiryDateRequired")),
    status: z
      .enum(["draft", "active", "expired", "cancelled", "terminated", "pending"])
      .optional(),
    files: z.array(z.instanceof(File)).optional(),
  });
}

export function createContractEditSchema(locale: Locale = "vi") {
  return z.object({
    contractNumber: z.string().min(1, message(locale, "contractNumberRequired")),
    contractName: z.string().optional(),
    contractTypeId: z.string().uuid(message(locale, "contractTypeInvalid")),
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
}

export type ContractCreateFormValues = z.infer<ReturnType<typeof createContractCreateSchema>>;
export type ContractEditFormValues = z.infer<ReturnType<typeof createContractEditSchema>>;

/** Static `vi` fallbacks kept for non-converted imports; forms should use the factories. */
export const contractCreateSchema = createContractCreateSchema();
export const contractEditSchema = createContractEditSchema();
