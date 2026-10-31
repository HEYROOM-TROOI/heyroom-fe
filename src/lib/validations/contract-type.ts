import { z } from "zod";

/**
 * Contract type validation schema as a factory (FE-I18N-01 §5.3.5):
 * `vi` wording is the source of truth; forms pass the current locale so
 * messages follow the page language.
 */

type Locale = "vi" | "en";

const VI = {
  codeRequired: "Vui lòng nhập mã loại hợp đồng",
  nameViRequired: "Vui lòng nhập tên tiếng Việt",
  nameEnRequired: "Vui lòng nhập tên tiếng Anh",
  descriptionRequired: "Vui lòng nhập mô tả",
} as const;

const EN: Record<keyof typeof VI, string> = {
  codeRequired: "Please enter the contract type code",
  nameViRequired: "Please enter the Vietnamese name",
  nameEnRequired: "Please enter the English name",
  descriptionRequired: "Please enter the description",
};

function message(locale: Locale, key: keyof typeof VI): string {
  return (locale === "en" ? EN : VI)[key];
}

export function createContractTypeSchema(locale: Locale = "vi") {
  return z.object({
    code: z.string().min(1, message(locale, "codeRequired")).max(200),
    nameVi: z.string().min(1, message(locale, "nameViRequired")).max(200),
    nameEn: z.string().min(1, message(locale, "nameEnRequired")).max(200),
    description: z.string().min(1, message(locale, "descriptionRequired")).max(200),
  });
}

export type ContractTypeFormValues = z.infer<ReturnType<typeof createContractTypeSchema>>;

/** Static `vi` fallback kept for non-converted imports; forms should use the factory. */
export const contractTypeSchema = createContractTypeSchema();
