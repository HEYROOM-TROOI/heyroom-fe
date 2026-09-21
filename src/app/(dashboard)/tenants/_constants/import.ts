export const FIELD_LABEL_MAP: Record<string, string> = {
  bed_codes: "Mã giường",
  bed_code: "Mã giường",
  full_name: "Họ và tên",
  email: "Email",
  phone: "Số điện thoại",
  id_card: "Số CCCD/CMND",
  date_of_birth: "Ngày sinh",
  nationality: "Quốc tịch",
  job: "Nghề nghiệp",
  emergency_contact_name: "Người liên hệ khẩn cấp",
  emergency_contact_phone: "Số điện thoại liên hệ khẩn cấp",
  emergency_contact_relationship: "Mối quan hệ với người liên hệ khẩn cấp",
  status: "Trạng thái",
  move_in_at: "Ngày vào ở",
  _: "Lỗi chung",
};

export const FIELD_GUIDE = [
  { label: "Họ và tên", required: true },
  { label: "Email", required: false },
  { label: "Số điện thoại", required: false },
  { label: "Số CCCD/CMND", required: false },
  { label: "Ngày sinh", required: false },
  { label: "Quốc tịch", required: false },
  { label: "Nghề nghiệp", required: false },
  { label: "Người liên hệ khẩn cấp", required: false },
  { label: "Số điện thoại liên hệ khẩn cấp", required: false },
  { label: "Mối quan hệ với người liên hệ khẩn cấp", required: false },
  { label: "Trạng thái", required: false },
  { label: "Ngày vào ở", required: false },
  { label: "Mã giường", required: true },
];

export const PAGE_SIZE = 10;
