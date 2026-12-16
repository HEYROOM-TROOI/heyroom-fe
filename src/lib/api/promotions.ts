import { mainInstance } from "@/api/mutator/custom-instance";

/** Homepage banners and vouchers for the HeyRoom plan fee (BE: contracts/promotion/schema.ts). */
export type BannerSize = "FULL" | "TWO_THIRDS" | "HALF" | "THIRD" | "QUARTER";

/** The words are part of the picture; `title_*` is what screen readers and search engines get. */
export interface PublicBanner {
  id: string;
  title_vi: string;
  title_en: string | null;
  href: string;
  size: BannerSize;
  image_url: string;
  mobile_image_url: string | null;
}

export interface Banner extends PublicBanner {
  image_file_id: string | null;
  mobile_image_file_id: string | null;
  default_image: string | null;
  default_mobile_image: string | null;
  starts_at: string | null;
  ends_at: string | null;
  is_active: boolean;
  updated_at: string;
}
export type BannerInput = Pick<
  Banner,
  | "title_vi"
  | "title_en"
  | "href"
  | "size"
  | "image_file_id"
  | "mobile_image_file_id"
  | "starts_at"
  | "ends_at"
  | "is_active"
>;

export interface PublicVoucher {
  id: string;
  code: string;
  title_vi: string;
  title_en: string | null;
  description_vi: string | null;
  description_en: string | null;
  discount_type: "PERCENT" | "FIXED";
  discount_value: number;
  max_discount: number | null;
  min_amount: number;
  purpose: "ALL" | "ONBOARDING" | "RENEWAL";
  plan_codes: string[];
  period_months: number[];
  ends_at: string | null;
}

export interface Voucher extends PublicVoucher {
  max_redemptions: number | null;
  per_user_limit: number;
  starts_at: string | null;
  is_active: boolean;
  show_on_home: boolean;
  sort_order: number;
  used_count: number;
  discount_total?: number;
}
export type VoucherInput = Omit<Voucher, "id" | "used_count" | "discount_total">;

export interface PublicPromotions {
  banners: PublicBanner[];
  vouchers: PublicVoucher[];
}

export interface VoucherPrice {
  code: string;
  title_vi: string;
  title_en: string | null;
  list_amount: number;
  discount_amount: number;
  amount: number;
}

type Envelope<T> = { success: boolean; data?: T | null };

export const BANNERS_QUERY_KEY = ["/api/v1/promotions/banners"] as const;
export const VOUCHERS_QUERY_KEY = ["/api/v1/promotions/vouchers"] as const;

export const listBanners = () =>
  mainInstance<Envelope<Banner[]>>({ url: "/api/v1/promotions/banners", method: "GET" });
export const saveBanner = (data: BannerInput, id?: string) =>
  mainInstance<Envelope<Banner>>({
    url: `/api/v1/promotions/banners${id ? `/${id}` : ""}`,
    method: id ? "PUT" : "POST",
    data,
  });
export const saveBannerLayout = (items: Array<{ id: string; size: BannerSize }>) =>
  mainInstance<Envelope<Banner[]>>({
    url: "/api/v1/promotions/banner-layout",
    method: "PUT",
    data: { items },
  });
export const deleteBanner = (id: string) =>
  mainInstance<Envelope<{ id: string }>>({
    url: `/api/v1/promotions/banners/${id}`,
    method: "DELETE",
  });

export const listVouchers = () =>
  mainInstance<Envelope<Voucher[]>>({ url: "/api/v1/promotions/vouchers", method: "GET" });
export const saveVoucher = (data: VoucherInput, id?: string) =>
  mainInstance<Envelope<Voucher>>({
    url: `/api/v1/promotions/vouchers${id ? `/${id}` : ""}`,
    method: id ? "PUT" : "POST",
    data,
  });
export const deleteVoucher = (id: string) =>
  mainInstance<Envelope<{ id: string }>>({
    url: `/api/v1/promotions/vouchers/${id}`,
    method: "DELETE",
  });

export const previewVoucher = (data: {
  code: string;
  plan_code: string;
  period_months: number;
  purpose: "ONBOARDING" | "RENEWAL";
}) =>
  mainInstance<Envelope<VoucherPrice>>({
    url: "/api/v1/vouchers/preview",
    method: "POST",
    data,
  });
