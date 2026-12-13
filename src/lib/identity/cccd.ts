/**
 * Vietnamese chip ID card (CCCD / Căn cước) QR payload, printed on the front:
 *   "<12-digit id>|<old 9-digit CMND or empty>|<full name>|<DOB ddmmyyyy>|<Nam|Nữ>|<permanent address>|<issue date ddmmyyyy>"
 * Newer cards may append extra fields; only the first seven are read. The
 * place of issue is not in the QR, so it is suggested from the issue date.
 */
export interface CccdData {
  id_number: string;
  full_name: string;
  date_of_birth: string;
  gender: "MALE" | "FEMALE";
  permanent_address: string;
  id_issued_date: string;
  id_issued_place: string;
}

const toIso = (value: string | undefined): string | null => {
  const match = /^(\d{2})(\d{2})(\d{4})$/.exec(value?.trim() ?? "");
  return match ? `${match[3]}-${match[2]}-${match[1]}` : null;
};

/** Authority printed on cards by issue period (Căn cước from 01/07/2024 is issued by the Ministry). */
export function suggestIssuedPlace(issuedDate: string): string {
  if (issuedDate >= "2024-07-01") return "Bộ Công an";
  if (issuedDate >= "2021-01-01") return "Cục Cảnh sát quản lý hành chính về trật tự xã hội";
  return "Cục Cảnh sát ĐKQL cư trú và DLQG về dân cư";
}

export function parseCccdQr(payload: string): CccdData | null {
  const parts = payload.trim().split("|");
  if (parts.length < 7) return null;
  const [idNumber, , fullName, dob, gender, address, issued] = parts.map((part) =>
    part.trim(),
  );
  const dateOfBirth = toIso(dob);
  const issuedDate = toIso(issued);
  if (!/^\d{12}$/.test(idNumber ?? "") || !fullName || !dateOfBirth || !issuedDate)
    return null;
  return {
    id_number: idNumber!,
    full_name: fullName,
    date_of_birth: dateOfBirth,
    gender: /^n[uữ]/i.test(gender ?? "") && !/^nam$/i.test(gender ?? "") ? "FEMALE" : "MALE",
    permanent_address: address ?? "",
    id_issued_date: issuedDate,
    id_issued_place: suggestIssuedPlace(issuedDate),
  };
}
