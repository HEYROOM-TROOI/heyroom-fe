import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  CalendarDays,
  Check,
  Clock3,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Star,
} from "lucide-react";
import { ListingRequestDemoForm } from "@/components/public-site/ListingRequestDemoForm";
import { PublicSiteFooter } from "@/components/public-site/PublicSiteFooter";
import { PublicSiteHeader } from "@/components/public-site/PublicSiteHeader";
import {
  DEMO_LISTINGS,
  formatMonthlyRent,
  getDemoListing,
} from "@/lib/public-marketplace/demo-listings";

export const dynamicParams = false;

export function generateStaticParams() {
  return DEMO_LISTINGS.map((listing) => ({ slug: listing.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const listing = getDemoListing(slug);
  return {
    title: listing ? `${listing.title} · Trang mẫu` : "Không tìm thấy tin",
    description: listing?.description,
    robots: { index: false, follow: false },
  };
}

export default async function ListingDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const listing = getDemoListing(slug);
  if (!listing) notFound();

  const gallery = [
    listing.image,
    "/landing/property-apartment.jpg",
    "/landing/property-house.jpg",
    "/landing/property-villa.jpg",
  ];

  return (
    <main className="min-h-screen bg-[#fbfaf7] text-slate-900">
      <PublicSiteHeader />
      <div className="mx-auto max-w-7xl px-5 py-6 sm:px-8 lg:px-10">
        <Link
          href="/find-room"
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-[#123b70]"
        >
          <ArrowLeft className="size-4" /> Quay lại danh sách
        </Link>
        <div className="mt-5 border border-[#ead4b5] bg-[#fff9ef] px-4 py-3 text-sm leading-6 text-[#6e4b23]">
          <strong>Dữ liệu minh hoạ.</strong> Trang này dùng để review luồng và giao diện. Ảnh,
          mức thuê, địa chỉ và thông tin chủ trọ chưa phải dữ liệu thật; hiện chưa có API
          listing công khai.
        </div>

        <div className="mt-7 flex flex-col gap-5 border-b border-[#e8e2d8] pb-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-sm font-medium text-[#b85e15]">
              {listing.kindLabel} · Trang xem trước
            </p>
            <h1 className="mt-2 text-3xl leading-tight font-semibold tracking-[-0.035em] text-slate-950 sm:text-4xl">
              {listing.title}
            </h1>
            <p className="mt-3 flex items-center gap-2 text-sm text-slate-600">
              <MapPin className="size-4" /> {listing.addressLabel} · khu vực minh hoạ
            </p>
          </div>
          <div className="md:text-right">
            <p className="text-xs text-slate-500">Mức thuê ví dụ</p>
            <p className="mt-1 text-2xl font-semibold text-[#123b70]">
              {formatMonthlyRent(listing.price)}
              <span className="ml-1 text-sm font-normal text-slate-500">/ tháng</span>
            </p>
          </div>
        </div>

        <section
          aria-label="Ảnh minh hoạ không gian"
          className="mt-6 grid gap-2 md:grid-cols-[1.6fr_1fr]"
        >
          <div className="relative min-h-[280px] overflow-hidden bg-[#e9e2d6] md:min-h-[430px]">
            <Image
              src={gallery[0]}
              alt={`${listing.title} — ảnh không gian minh hoạ`}
              fill
              priority
              sizes="(min-width: 768px) 60vw, 100vw"
              className="object-cover"
            />
            <span className="absolute bottom-4 left-4 bg-white/95 px-3 py-2 text-xs font-semibold text-slate-700">
              Ảnh minh hoạ
            </span>
          </div>
          <div className="grid grid-cols-3 gap-2 md:grid-cols-1 md:grid-rows-3">
            {gallery.slice(1).map((image, index) => (
              <div
                key={`${image}-${index}`}
                className="relative min-h-24 overflow-hidden bg-[#e9e2d6] md:min-h-0"
              >
                <Image
                  src={image}
                  alt={`Ảnh không gian minh hoạ ${index + 2}`}
                  fill
                  sizes="(min-width: 768px) 35vw, 33vw"
                  className="object-cover"
                />
              </div>
            ))}
          </div>
        </section>

        <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div className="space-y-10">
            <section>
              <h2 className="text-xl font-semibold tracking-[-0.02em]">
                Thông tin không gian
              </h2>
              <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600">
                {listing.description}
              </p>
              <dl className="mt-6 grid grid-cols-2 gap-px border border-[#e8e2d8] bg-[#e8e2d8] sm:grid-cols-3">
                {[
                  ["Diện tích", `${listing.area} m²`],
                  ["Loại hình", listing.kindLabel],
                  ["Khu vực", listing.district],
                ].map(([label, value]) => (
                  <div key={label} className="bg-white p-4">
                    <dt className="text-xs text-slate-500">{label}</dt>
                    <dd className="mt-1 font-semibold text-slate-900">{value}</dd>
                  </div>
                ))}
              </dl>
              <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                {listing.features.map((feature) => (
                  <li key={feature} className="flex items-center gap-2 text-sm text-slate-700">
                    <Check className="size-4 text-[#25644d]" /> {feature}
                  </li>
                ))}
              </ul>
            </section>

            <section className="border-t border-[#e8e2d8] pt-8">
              <div className="flex items-center gap-3">
                <Star className="size-5 text-[#b85e15]" />
                <h2 className="text-xl font-semibold tracking-[-0.02em]">
                  Đánh giá từ người thuê
                </h2>
              </div>
              <div className="mt-4 border border-dashed border-slate-300 bg-white p-5 text-sm leading-6 text-slate-600">
                Chưa có đánh giá xác thực cho tin mẫu này. Khi tính năng được triển khai, đánh
                giá sẽ gắn với lịch sử thuê để tránh hiển thị nhận xét không có căn cứ.
              </div>
            </section>

            <section className="border-t border-[#e8e2d8] pt-8">
              <h2 className="text-xl font-semibold tracking-[-0.02em]">Vị trí và khu vực</h2>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                Vị trí chính xác chỉ hiển thị khi chủ trọ đăng toạ độ thật cho tin.
              </p>
              <div className="mt-4 flex min-h-52 items-center justify-center border border-slate-200 bg-[#f1eee7] px-6 py-8 text-center">
                <div className="max-w-sm">
                  <MapPin className="mx-auto size-6 text-[#123b70]" />
                  <p className="mt-3 font-semibold text-slate-900">Chưa có toạ độ tin đăng</p>
                  <p className="mt-2 text-sm leading-6 text-slate-600">
                    Bản đồ thật sẽ đánh dấu địa điểm do chủ trọ cung cấp; trang mẫu không tự
                    bịa vị trí.
                  </p>
                </div>
              </div>
            </section>

            <section className="border-t border-[#e8e2d8] pt-8">
              <h2 className="text-xl font-semibold tracking-[-0.02em]">
                Các bước trước khi thuê
              </h2>
              <ol className="mt-5 grid gap-5 sm:grid-cols-2">
                {[
                  [
                    CalendarDays,
                    "Chọn thời gian xem",
                    "Gửi khung giờ thuận tiện để chủ trọ phản hồi.",
                  ],
                  [
                    MessageCircle,
                    "Trao đổi thông tin",
                    "Hỏi về chi phí, tiện ích và điều kiện thuê.",
                  ],
                  [MapPin, "Gặp trực tiếp", "Đến xem phòng và xác nhận thông tin ngoài đời."],
                  [
                    ShieldCheck,
                    "Hoàn tất cùng chủ trọ",
                    "Nếu hai bên thống nhất, chủ trọ làm thủ tục và cấp quyền vào khu nhà.",
                  ],
                ].map(([Icon, title, description]) => (
                  <li
                    key={String(title)}
                    className="flex gap-4 border-t border-slate-300 pt-4"
                  >
                    <Icon className="mt-0.5 size-5 shrink-0 text-[#123b70]" />
                    <div>
                      <h3 className="font-semibold text-slate-900">{String(title)}</h3>
                      <p className="mt-1 text-sm leading-6 text-slate-600">
                        {String(description)}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </section>
          </div>

          <aside className="h-fit border border-[#e8e2d8] bg-white p-5 lg:sticky lg:top-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-[#b85e15]">KẾT NỐI CHỦ TRỌ</p>
                <h2 className="mt-2 text-lg font-semibold text-slate-950">
                  Liên hệ hoặc hẹn xem
                </h2>
              </div>
              <Clock3 className="size-5 text-[#123b70]" />
            </div>
            <p className="mt-3 text-sm leading-6 text-slate-600">
              Tin thật sẽ hiển thị số điện thoại/email chủ trọ đã chọn công khai. Khách cũng có
              thể gửi yêu cầu xem phòng hoặc yêu cầu thuê.
            </p>
            <div className="mt-5 space-y-3 border-y border-slate-200 py-4 text-sm text-slate-500">
              <p className="flex items-center gap-2">
                <Phone className="size-4" /> Số điện thoại chưa có trong bản mẫu
              </p>
              <p className="flex items-center gap-2">
                <Mail className="size-4" /> Email chưa có trong bản mẫu
              </p>
              <p className="flex items-center gap-2">
                <MessageCircle className="size-4" /> Chat trực tuyến chưa kết nối
              </p>
            </div>
            <a
              href="#gui-yeu-cau"
              className="mt-5 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-[#123b70] px-4 py-3 text-sm font-semibold text-white hover:bg-[#0d2f5b]"
            >
              <CalendarDays className="size-4" /> Đặt lịch xem / yêu cầu thuê
            </a>
            <p className="mt-3 flex items-start gap-2 text-xs leading-5 text-slate-500">
              <ShieldCheck className="mt-0.5 size-4 shrink-0" /> Nên xem phòng và trao đổi trực
              tiếp trước khi xác nhận thuê.
            </p>
          </aside>
        </div>

        <section id="gui-yeu-cau" className="mt-12 scroll-mt-6 border-t border-[#e8e2d8] pt-8">
          <div className="grid gap-8 lg:grid-cols-[0.7fr_1.3fr]">
            <div>
              <h2 className="text-2xl font-semibold tracking-[-0.03em]">
                Gửi yêu cầu cho chủ trọ
              </h2>
              <p className="mt-3 text-sm leading-6 text-slate-600">
                Bạn có thể chọn lịch xem trước hoặc gửi mong muốn thuê. Chủ trọ sẽ xác nhận
                thời gian và trao đổi các bước tiếp theo.
              </p>
            </div>
            <ListingRequestDemoForm listingName={listing.title} />
          </div>
        </section>
      </div>
      <PublicSiteFooter />
    </main>
  );
}
