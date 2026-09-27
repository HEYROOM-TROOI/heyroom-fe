export type ListingKind = "room" | "studio" | "house";

export type PublicListingPreview = {
  slug: string;
  title: string;
  kind: ListingKind;
  kindLabel: string;
  district: string;
  city: string;
  addressLabel: string;
  price: number;
  area: number;
  image: string;
  description: string;
  features: string[];
};

/**
 * Visual fixtures only. There is no public listing API in the current backend;
 * keep these values visibly labelled as examples in every public surface.
 */
export const DEMO_LISTINGS: PublicListingPreview[] = [
  {
    slug: "studio-quan-7",
    title: "Studio đầy đủ nội thất",
    kind: "studio",
    kindLabel: "Studio",
    district: "Quận 7",
    city: "TP. Hồ Chí Minh",
    addressLabel: "Quận 7, TP. Hồ Chí Minh",
    price: 3_500_000,
    area: 24,
    image: "/landing/property-apartment.jpg",
    description:
      "Mẫu nội dung giới thiệu một căn studio gọn gàng, phù hợp người muốn xem thông tin phòng, chi phí và khu vực trước khi hẹn chủ nhà.",
    features: ["Có nội thất", "Khu vực để xe", "Giờ giấc linh hoạt"],
  },
  {
    slug: "can-ho-binh-thanh",
    title: "Căn hộ một phòng ngủ",
    kind: "studio",
    kindLabel: "Căn hộ",
    district: "Bình Thạnh",
    city: "TP. Hồ Chí Minh",
    addressLabel: "Bình Thạnh, TP. Hồ Chí Minh",
    price: 5_200_000,
    area: 36,
    image: "/landing/property-house.jpg",
    description:
      "Mẫu trang trọ cho phép người xem so sánh diện tích, mức thuê và tiện nghi trước khi liên hệ hoặc đăng ký lịch xem.",
    features: ["Phòng riêng", "Gần tuyến xe buýt", "Có khu bếp"],
  },
  {
    slug: "nha-nguyen-can-thu-duc",
    title: "Nhà thuê cho gia đình",
    kind: "house",
    kindLabel: "Nhà nguyên căn",
    district: "Thủ Đức",
    city: "TP. Hồ Chí Minh",
    addressLabel: "TP. Thủ Đức, TP. Hồ Chí Minh",
    price: 6_800_000,
    area: 42,
    image: "/landing/property-villa.jpg",
    description:
      "Ví dụ nội dung dành cho nhà nguyên căn, nơi chủ nhà có thể công khai tiện ích, khu vực và các kênh liên hệ.",
    features: ["Không gian riêng", "Phù hợp gia đình", "Có chỗ để xe"],
  },
];

export function formatMonthlyRent(value: number): string {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(value);
}

export function getDemoListing(slug: string): PublicListingPreview | undefined {
  return DEMO_LISTINGS.find((listing) => listing.slug === slug);
}
