"use client";

import Link from "next/link";
import Image from "next/image";
import dynamic from "next/dynamic";
import { useState } from "react";
import {
  ArrowLeft,
  CalendarDays,
  Clock3,
  MapPin,
  MessageCircle,
  Mail,
  Phone,
  ShieldCheck,
  Star,
} from "lucide-react";
import { PublicSiteFooter } from "@/components/public-site/PublicSiteFooter";
import { PublicSiteHeader } from "@/components/public-site/PublicSiteHeader";
import {
  publicListingMediaUrl,
  usePublicListing,
  type PublicProperty,
} from "@/lib/api/public-marketplace";
import { sortPublicListingRooms } from "@/lib/public-listing-room";

const ListingInquiryForm = dynamic(
  () =>
    import("@/components/public-site/ListingInquiryForm").then(
      (module) => module.ListingInquiryForm,
    ),
  {
    ssr: false,
    loading: () => <div className="h-72 animate-pulse rounded-xl bg-slate-100" />,
  },
);

const ListingLocationMap = dynamic(
  () => import("@/components/public-site/ListingLocationMap"),
  {
    ssr: false,
    loading: () => <div className="h-80 animate-pulse bg-[#f1eee7]" />,
  },
);

function currency(value: number): string {
  return `${new Intl.NumberFormat("vi-VN").format(value)} ₫`;
}

export function LiveListingDetail({
  slug,
  initialListing,
}: {
  slug: string;
  initialListing?: PublicProperty;
}) {
  const listingQuery = usePublicListing(slug, initialListing);
  const listing = listingQuery.data?.data;
  const [selectedRoomId, setSelectedRoomId] = useState<string>();
  const sortedRooms = listing ? sortPublicListingRooms(listing.rooms) : [];
  const activeRoomId = selectedRoomId ?? sortedRooms[0]?.id;
  const startingRent = listing
    ? (listing.monthly_rent ?? sortedRooms[0]?.monthly_rent ?? null)
    : null;

  function selectRoom(roomId: string) {
    setSelectedRoomId(roomId);
    requestAnimationFrame(() =>
      document
        .getElementById("gui-yeu-cau")
        ?.scrollIntoView({ behavior: "smooth", block: "start" }),
    );
  }

  return (
    <main className="min-h-screen bg-[#fbfaf7] text-slate-900">
      <PublicSiteHeader />
      {listingQuery.isLoading ? (
        <div
          className="mx-auto max-w-7xl px-5 py-12 sm:px-8"
          aria-busy="true"
          aria-label="Đang tải tin đăng"
        >
          <div className="h-10 w-2/3 animate-pulse bg-slate-200" />
          <div className="mt-6 h-[26rem] animate-pulse bg-slate-200" />
          <div className="mt-6 h-44 animate-pulse bg-slate-200" />
        </div>
      ) : listingQuery.isError || !listing ? (
        <div className="mx-auto max-w-3xl px-5 py-20 text-center sm:px-8">
          <p className="text-xs font-bold tracking-[.16em] text-[#b85e15]">
            TIN KHÔNG CÒN KHẢ DỤNG
          </p>
          <h1 className="mt-3 text-3xl font-semibold">Không tìm thấy tin đăng</h1>
          <p className="mt-3 text-sm leading-6 text-slate-600">
            Tin có thể đã được chủ trọ ẩn, phòng không còn trống hoặc đường dẫn đã thay đổi.
          </p>
          <Link
            href="/find-room"
            className="mt-6 inline-flex items-center gap-2 font-semibold text-[#123b70]"
          >
            <ArrowLeft className="size-4" />
            Quay lại tìm trọ
          </Link>
        </div>
      ) : (
        <div className="mx-auto max-w-7xl px-5 py-6 sm:px-8 lg:px-10">
          <Link
            href="/find-room"
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-[#123b70]"
          >
            <ArrowLeft className="size-4" />
            Quay lại danh sách
          </Link>

          <div className="mt-6 flex flex-col gap-5 border-b border-[#e8e2d8] pb-6 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-sm font-semibold text-emerald-800">
                TIN ĐÃ XUẤT BẢN · {listing.name}
              </p>
              <h1 className="mt-2 max-w-3xl text-3xl font-semibold tracking-[-0.035em] text-slate-950 sm:text-4xl">
                {listing.title}
              </h1>
              <p className="mt-3 flex items-center gap-2 text-sm text-slate-600">
                <MapPin className="size-4 shrink-0" />
                {listing.address_line}, {listing.district ? `${listing.district}, ` : ""}
                {listing.city}
                {listing.ward ? `, ${listing.ward}` : ""}
              </p>
            </div>
            <div className="md:text-right">
              <p className="text-xs text-slate-500">Giá thuê từ</p>
              <p className="mt-1 text-2xl font-semibold text-[#123b70]">
                {startingRent !== null ? currency(startingRent) : "Liên hệ"}
                <span className="ml-1 text-sm font-normal text-slate-500">/ tháng</span>
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {listing.rooms.length} phòng đang nhận yêu cầu
              </p>
            </div>
          </div>

          {listing.media.length ? (
            <section
              aria-label="Ảnh và video của tin đăng"
              className="mt-6 grid gap-2 md:grid-cols-[1.6fr_1fr]"
            >
              {(() => {
                const ordered = [...listing.media].sort(
                  (a, b) => Number(b.is_cover) - Number(a.is_cover),
                );
                const cover = ordered[0];
                const rest = ordered.slice(1, 4);
                return (
                  <>
                    <div className="relative min-h-[280px] overflow-hidden bg-[#e9e2d6] md:min-h-[430px]">
                      {cover.mime_type.startsWith("video/") ? (
                        <video
                          src={publicListingMediaUrl(cover.url)}
                          controls
                          preload="metadata"
                          className="h-full min-h-[280px] w-full object-cover md:min-h-[430px]"
                          aria-label={`Video ${listing.title}`}
                        />
                      ) : (
                        <Image
                          src={publicListingMediaUrl(cover.url)}
                          alt={`Ảnh tin đăng ${listing.title}`}
                          fill
                          unoptimized
                          priority
                          sizes="(min-width: 1024px) 60vw, 100vw"
                          className="object-cover"
                        />
                      )}
                    </div>
                    <div className="grid grid-cols-3 gap-2 md:grid-cols-1 md:grid-rows-3">
                      {rest.map((media, index) => (
                        <div
                          key={media.id}
                          className="relative min-h-24 overflow-hidden bg-[#e9e2d6] md:min-h-0"
                        >
                          {media.mime_type.startsWith("video/") ? (
                            <video
                              src={publicListingMediaUrl(media.url)}
                              controls
                              preload="metadata"
                              className="h-full w-full object-cover"
                              aria-label={`Video ${index + 2} của ${listing.title}`}
                            />
                          ) : (
                            <Image
                              src={publicListingMediaUrl(media.url)}
                              alt={`Ảnh ${index + 2} của ${listing.title}`}
                              fill
                              unoptimized
                              sizes="(min-width: 768px) 40vw, 33vw"
                              className="object-cover"
                            />
                          )}
                        </div>
                      ))}
                      {Array.from({ length: Math.max(0, 3 - rest.length) }, (_, index) => (
                        <div key={`empty-${index}`} className="hidden bg-[#f1eee7] md:block" />
                      ))}
                    </div>
                  </>
                );
              })()}
            </section>
          ) : (
            <div className="mt-6 flex min-h-56 items-center justify-center border border-dashed border-slate-300 bg-white text-sm text-slate-500">
              Chủ trọ chưa thêm ảnh hoặc video cho tin này.
            </div>
          )}

          <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1fr)_380px]">
            <div className="space-y-10">
              <section>
                <h2 className="text-xl font-semibold">Thông tin tin đăng</h2>
                {listing.description ? (
                  <p className="mt-3 max-w-3xl text-sm leading-7 whitespace-pre-line text-slate-600">
                    {listing.description}
                  </p>
                ) : (
                  <p className="mt-3 text-sm text-slate-500">Chủ trọ chưa thêm phần mô tả.</p>
                )}
                <dl className="mt-6 grid grid-cols-2 gap-px border border-[#e8e2d8] bg-[#e8e2d8] sm:grid-cols-3">
                  {[
                    ["Loại hình", listing.property_type],
                    ["Khu vực", listing.district ?? listing.city],
                    ["Phòng trống", String(listing.rooms.length)],
                    ...(listing.available_from
                      ? [
                          [
                            "Có thể nhận phòng từ",
                            new Date(`${listing.available_from}T00:00:00`).toLocaleDateString(
                              "vi-VN",
                              { day: "2-digit", month: "2-digit", year: "numeric" },
                            ),
                          ],
                        ]
                      : []),
                  ].map(([label, value]) => (
                    <div key={label} className="bg-white p-4">
                      <dt className="text-xs text-slate-500">{label}</dt>
                      <dd className="mt-1 font-semibold text-slate-900">{value}</dd>
                    </div>
                  ))}
                </dl>
                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  {sortedRooms.map((room) => (
                    <button
                      key={room.id}
                      type="button"
                      onClick={() => selectRoom(room.id)}
                      className={`border bg-white p-4 text-left transition hover:-translate-y-0.5 hover:border-[#123b70] hover:shadow-md ${activeRoomId === room.id ? "border-[#123b70] ring-2 ring-[#123b70]/15" : "border-slate-200"}`}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <h3 className="font-semibold">{room.name}</h3>
                        <span className="text-sm font-semibold text-[#123b70]">
                          {currency(room.monthly_rent)} / tháng
                        </span>
                      </div>
                      <p className="mt-2 text-xs text-slate-500">
                        {room.area_m2 ? `${room.area_m2} m² · ` : ""}Tối đa {room.capacity}{" "}
                        người
                      </p>
                      <span className="mt-3 block text-xs font-semibold text-[#123b70]">
                        Chọn phòng này
                      </span>
                    </button>
                  ))}
                </div>
              </section>

              <section className="border-t border-[#e8e2d8] pt-8">
                <div className="flex items-center gap-3">
                  <Star className="size-5 text-[#b85e15]" />
                  <h2 className="text-xl font-semibold">Đánh giá</h2>
                </div>
                <p className="mt-4 border border-dashed border-slate-300 bg-white p-5 text-sm leading-6 text-slate-600">
                  HeyRoom chưa có nguồn đánh giá gắn với hợp đồng thuê đã xác thực cho tin này.
                  Chúng tôi chỉ hiển thị đánh giá sau khi có cơ chế xác minh người thuê.
                </p>
              </section>

              <section className="border-t border-[#e8e2d8] pt-8">
                <h2 className="text-xl font-semibold">Vị trí và khu vực</h2>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  {listing.address_line}, {listing.district ? `${listing.district}, ` : ""}
                  {listing.city}
                </p>
                <div className="mt-4">
                  {listing.latitude !== null && listing.longitude !== null ? (
                    <ListingLocationMap listing={listing} />
                  ) : (
                    <div className="flex min-h-52 items-center justify-center border border-dashed border-slate-300 bg-white px-6 py-8 text-center text-sm text-slate-600">
                      Tin đăng chưa có toạ độ bản đồ do chủ trọ cung cấp.
                    </div>
                  )}
                </div>
              </section>

              <section className="border-t border-[#e8e2d8] pt-8">
                <h2 className="text-xl font-semibold">Các bước trước khi thuê</h2>
                <ol className="mt-5 grid gap-5 sm:grid-cols-2">
                  {[
                    [CalendarDays, "Hẹn thời gian xem", "Gửi khung giờ để chủ trọ xác nhận."],
                    [
                      MessageCircle,
                      "Trao đổi chi phí",
                      "Hỏi về tiền cọc, dịch vụ và điều kiện thuê.",
                    ],
                    [
                      MapPin,
                      "Gặp trực tiếp",
                      "Đến xem phòng và xác nhận thông tin ngoài đời.",
                    ],
                    [
                      ShieldCheck,
                      "Ký và nhận phòng",
                      "Hoàn tất hợp đồng, hồ sơ cần thiết và thời điểm nhận phòng.",
                    ],
                  ].map(([Icon, title, description]) => (
                    <li
                      key={String(title)}
                      className="flex gap-4 border-t border-slate-300 pt-4"
                    >
                      <Icon className="mt-0.5 size-5 shrink-0 text-[#123b70]" />
                      <div>
                        <h3 className="font-semibold">{String(title)}</h3>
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
                  <h2 className="mt-2 text-lg font-semibold">Liên hệ hoặc thuê phòng</h2>
                  <p className="mt-1 text-sm text-slate-600">
                    Chủ nhà:{" "}
                    <span className="font-semibold text-slate-900">{listing.owner_name}</span>
                  </p>
                </div>
                <Clock3 className="size-5 text-[#123b70]" />
              </div>
              <p className="mt-3 text-sm leading-6 text-slate-600">
                Liên hệ trực tiếp qua kênh chủ nhà công khai, hoặc gửi yêu cầu thuê một phòng
                cụ thể ngay trên HeyRoom.
              </p>
              <div className="mt-5 border-y border-slate-200 py-4 text-sm text-slate-500">
                {listing.contact_phone || listing.contact_email || listing.contact_zalo ? (
                  <div className="space-y-2">
                    {listing.contact_phone && (
                      <a
                        className="flex items-center gap-2 font-semibold text-[#123b70] hover:underline"
                        href={`tel:${listing.contact_phone}`}
                      >
                        <Phone className="size-4" />
                        {listing.contact_phone}
                      </a>
                    )}
                    {listing.contact_email && (
                      <a
                        className="flex items-center gap-2 font-semibold text-[#123b70] hover:underline"
                        href={`mailto:${listing.contact_email}`}
                      >
                        <Mail className="size-4" />
                        {listing.contact_email}
                      </a>
                    )}
                    {listing.contact_zalo && (
                      <a
                        className="flex items-center gap-2 font-semibold text-[#123b70] hover:underline"
                        href={
                          listing.contact_zalo.startsWith("http")
                            ? listing.contact_zalo
                            : `https://zalo.me/${listing.contact_zalo.replace(/\D/g, "")}`
                        }
                        target="_blank"
                        rel="noreferrer"
                      >
                        <MessageCircle className="size-4" />
                        Liên hệ qua Zalo
                      </a>
                    )}
                  </div>
                ) : (
                  <p>
                    Chủ nhà chưa công khai kênh liên hệ. Bạn có thể gửi yêu cầu thuê ngay bên
                    dưới.
                  </p>
                )}
              </div>
              <a
                href="#gui-yeu-cau"
                className="mt-5 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-[#123b70] px-4 py-3 text-sm font-semibold text-white hover:bg-[#0d2f5b]"
              >
                <CalendarDays className="size-4" />
                Chọn phòng và gửi yêu cầu thuê
              </a>
              <p className="mt-3 flex items-start gap-2 text-xs leading-5 text-slate-500">
                <ShieldCheck className="mt-0.5 size-4 shrink-0" />
                Chủ nhà tiếp nhận sẽ tạo hồ sơ chờ; phòng chỉ ghi nhận đang thuê sau khi hoàn
                tất hợp đồng.
              </p>
            </aside>
          </div>

          <section
            id="gui-yeu-cau"
            className="mt-12 scroll-mt-6 border-t border-[#e8e2d8] pt-8"
          >
            <div className="grid gap-8 lg:grid-cols-[0.7fr_1.3fr]">
              <div>
                <p className="text-xs font-bold tracking-[.16em] text-[#b85e15]">LIÊN HỆ</p>
                <h2 className="mt-2 text-2xl font-semibold tracking-[-0.03em]">
                  Gửi yêu cầu thuê phòng
                </h2>
                <p className="mt-3 text-sm leading-6 text-slate-600">
                  Chọn phòng, ngày dự kiến chuyển vào và số người ở để chủ nhà tiếp nhận. Bạn
                  chưa cần tải giấy tờ tùy thân ở bước này.
                </p>
              </div>
              <ListingInquiryForm
                listing={listing}
                selectedRoomId={activeRoomId}
                onRoomChange={setSelectedRoomId}
              />
            </div>
          </section>
        </div>
      )}
      <PublicSiteFooter />
    </main>
  );
}
