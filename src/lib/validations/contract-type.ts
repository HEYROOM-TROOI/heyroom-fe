import { z } from "zod";

export const contractTypeSchema = z.object({
  code: z.string().min(1, "Vui lòng nhập mã loại hợp đồng").max(200),
  nameVi: z.string().min(1, "Vui lòng nhập tên tiếng Việt").max(200),
  nameEn: z.string().min(1, "Vui lòng nhập tên tiếng Anh").max(200),
  description: z.string().min(1, "Vui lòng nhập mô tả").max(200),
});

export type ContractTypeFormValues = z.infer<typeof contractTypeSchema>;
