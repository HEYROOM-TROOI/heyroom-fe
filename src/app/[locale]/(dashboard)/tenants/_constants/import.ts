/**
 * Excel import constants. Values are i18n keys in the `tenants` namespace
 * (`excelImport.*`) resolved with t() at render time — Excel column keys and
 * API field names stay stable data (FE-I18N-01 §4.6).
 */
export const FIELD_LABEL_MAP: Record<string, string> = {
  bed_codes: "excelImport.fields.bedCodes",
  bed_code: "excelImport.fields.bedCodes",
  full_name: "excelImport.fields.fullName",
  email: "excelImport.fields.email",
  phone: "excelImport.fields.phone",
  id_card: "excelImport.fields.idCard",
  date_of_birth: "excelImport.fields.dateOfBirth",
  nationality: "excelImport.fields.nationality",
  job: "excelImport.fields.job",
  emergency_contact_name: "excelImport.fields.emergencyName",
  emergency_contact_phone: "excelImport.fields.emergencyPhone",
  emergency_contact_relationship: "excelImport.fields.emergencyRelation",
  status: "excelImport.fields.status",
  move_in_at: "excelImport.fields.moveInAt",
  _: "excelImport.fields.generic",
};

export const FIELD_GUIDE: { key: string; required: boolean }[] = [
  { key: "excelImport.fields.fullName", required: true },
  { key: "excelImport.fields.email", required: false },
  { key: "excelImport.fields.phone", required: false },
  { key: "excelImport.fields.idCard", required: false },
  { key: "excelImport.fields.dateOfBirth", required: false },
  { key: "excelImport.fields.nationality", required: false },
  { key: "excelImport.fields.job", required: false },
  { key: "excelImport.fields.emergencyName", required: false },
  { key: "excelImport.fields.emergencyPhone", required: false },
  { key: "excelImport.fields.emergencyRelation", required: false },
  { key: "excelImport.fields.status", required: false },
  { key: "excelImport.fields.moveInAt", required: false },
  { key: "excelImport.fields.bedCodes", required: true },
];

export const PAGE_SIZE = 10;
