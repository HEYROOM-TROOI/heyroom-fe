import type { Metadata } from "next";
import { LiveListingDetail } from "@/components/public-site/LiveListingDetail";

export const metadata: Metadata = {
  title: "Chi tiết tin trọ · HeyRoom",
  description: "Xem thông tin phòng trọ đã xuất bản và gửi yêu cầu cho chủ trọ trên HeyRoom.",
};

export default async function ListingDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <LiveListingDetail slug={slug} />;
}
