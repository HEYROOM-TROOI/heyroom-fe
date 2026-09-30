"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight, Map, MapPin, Search, SlidersHorizontal } from "lucide-react";
import {
  DEMO_LISTINGS,
  formatMonthlyRent,
  type ListingKind,
} from "@/lib/public-marketplace/demo-listings";
import {
  publicListingMediaUrl,
  usePublicListings,
  type PublicProperty,
} from "@/lib/api/public-marketplace";

type Filters = { q: string; kind: string; city: string; maxPrice: string };

export function FindRoomResults({ initialFilters }: { initialFilters: Filters }) {
  const [filters, setFilters] = useState(initialFilters);
  const [mapOpen, setMapOpen] = useState(false);
  const listingsQuery = usePublicListings(filters.city || undefined);
  const publishedListings = listingsQuery.data?.data?.rows ?? [];
  const liveResults = useMemo(() => {
    const query = filters.q.trim().toLocaleLowerCase("vi-VN");
    const maxPrice = filters.maxPrice ? Number(filters.maxPrice) : Number.POSITIVE_INFINITY;
    const kindByProperty: Record<PublicProperty["property_type"], ListingKind> = {
      HOUSE: "house",
      MINI_APARTMENT: "studio",
      DORM: "room",
      OTHER: "room",
    };
    return publishedListings.filter((listing) => {
      const kind = kindByProperty[listing.property_type];
      const price =
        listing.monthly_rent ?? Math.min(...listing.rooms.map((room) => room.monthly_rent));
      const searchable =
        `${listing.title} ${listing.name} ${listing.address_line} ${listing.district ?? ""} ${listing.city}`.toLocaleLowerCase(
          "vi-VN",
        );
      return (
        (!query || searchable.includes(query)) &&
        (!filters.kind || kind === filters.kind) &&
        price <= maxPrice
      );
    });
  }, [filters, publishedListings]);
  const results = useMemo(() => {
    const query = filters.q.trim().toLocaleLowerCase("vi-VN");
    const maxPrice = filters.maxPrice ? Number(filters.maxPrice) : Number.POSITIVE_INFINITY;
    return DEMO_LISTINGS.filter((listing) => {
      const matchesText =
        !query ||
        `${listing.title} ${listing.district} ${listing.city} ${listing.kindLabel}`
          .toLocaleLowerCase("vi-VN")
          .includes(query);
      const matchesKind = !filters.kind || listing.kind === (filters.kind as ListingKind);
      const matchesCity =
        !filters.city ||
        listing.city
          .toLocaleLowerCase("vi-VN")
          .includes(filters.city.toLocaleLowerCase("vi-VN"));
      return matchesText && matchesKind && matchesCity && listing.price <= maxPrice;
    });
  }, [filters]);

  return (
    <>
      <section className="border-b border-[#e8e2d8] bg-[#f1eee7]">
        <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8 lg:px-10 lg:py-14">
          <p className="text-sm font-semibold text-[#b85e15]">TÌM KHÔNG GIAN PHÙ HỢP</p>
          <div className="mt-3 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <h1 className="max-w-2xl text-3xl leading-tight font-semibold tracking-[-0.035em] text-slate-950 sm:text-4xl">
                Tìm trọ theo khu vực, mức thuê và nhu cầu của bạn.
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600">
                Tin đã xuất bản được tải từ HeyRoom. Các mẫu giao diện được tách riêng bên
                dưới.
              </p>
            </div>
            <button
              type="button"
              aria-expanded={mapOpen}
              onClick={() => setMapOpen((open) => !open)}
              className="inline-flex min-h-11 items-center justify-center gap-2 self-start rounded-full border border-[#123b70] px-4 py-2.5 text-sm font-semibold text-[#123b70] transition hover:bg-white md:self-auto"
            >
              <Map className="size-4" /> {mapOpen ? "Ẩn bản đồ" : "Xem bản đồ"}
            </button>
          </div>

          <form
            action="/find-room"
            method="get"
            onSubmit={(event) => {
              event.preventDefault();
              const formData = new FormData(event.currentTarget);
              setFilters({
                q: String(formData.get("q") ?? ""),
                kind: String(formData.get("kind") ?? ""),
                city: String(formData.get("city") ?? ""),
                maxPrice: String(formData.get("maxPrice") ?? ""),
              });
            }}
            className="mt-7 grid gap-3 border border-[#e8e2d8] bg-white p-4 shadow-[0_16px_35px_-28px_rgba(15,23,42,0.45)] sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr_auto] lg:p-5"
          >
            <label className="text-xs font-semibold text-slate-600">
              Khu vực hoặc từ khoá
              <span className="relative mt-1.5 block">
                <Search className="pointer-events-none absolute top-3 left-3 size-4 text-slate-400" />
                <input
                  name="q"
                  value={filters.q}
                  onChange={(event) =>
                    setFilters((current) => ({ ...current, q: event.target.value }))
                  }
                  placeholder="Quận, thành phố, loại phòng"
                  className="h-11 w-full border border-slate-300 pr-3 pl-9 text-sm font-normal text-slate-900 outline-none focus:border-[#123b70] focus:ring-2 focus:ring-[#123b70]/20"
                />
              </span>
            </label>
            <label className="text-xs font-semibold text-slate-600">
              Loại hình
              <select
                name="kind"
                value={filters.kind}
                onChange={(event) =>
                  setFilters((current) => ({ ...current, kind: event.target.value }))
                }
                className="mt-1.5 h-11 w-full border border-slate-300 bg-white px-3 text-sm font-normal text-slate-900 outline-none focus:border-[#123b70] focus:ring-2 focus:ring-[#123b70]/20"
              >
                <option value="">Tất cả</option>
                <option value="room">Phòng trọ</option>
                <option value="studio">Studio / căn hộ</option>
                <option value="house">Nhà nguyên căn</option>
              </select>
            </label>
            <label className="text-xs font-semibold text-slate-600">
              Thành phố
              <input
                name="city"
                value={filters.city}
                onChange={(event) =>
                  setFilters((current) => ({ ...current, city: event.target.value }))
                }
                placeholder="Ví dụ: Hồ Chí Minh"
                className="mt-1.5 h-11 w-full border border-slate-300 px-3 text-sm font-normal text-slate-900 outline-none focus:border-[#123b70] focus:ring-2 focus:ring-[#123b70]/20"
              />
            </label>
            <label className="text-xs font-semibold text-slate-600">
              Giá tối đa / tháng
              <input
                name="maxPrice"
                type="number"
                min="0"
                step="500000"
                value={filters.maxPrice}
                onChange={(event) =>
                  setFilters((current) => ({ ...current, maxPrice: event.target.value }))
                }
                placeholder="Không giới hạn"
                className="mt-1.5 h-11 w-full border border-slate-300 px-3 text-sm font-normal text-slate-900 outline-none focus:border-[#123b70] focus:ring-2 focus:ring-[#123b70]/20"
              />
            </label>
            <button
              type="submit"
              className="inline-flex min-h-11 items-center justify-center gap-2 self-end rounded-full bg-[#123b70] px-5 text-sm font-semibold text-white transition hover:bg-[#0d2f5b] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70]"
            >
              <SlidersHorizontal className="size-4" /> Lọc
            </button>
          </form>
        </div>
      </section>

      {mapOpen && (
        <section aria-label="Bản đồ xem trước" className="border-b border-[#e8e2d8] bg-white">
          <div className="mx-auto max-w-7xl px-5 py-6 sm:px-8 lg:px-10">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-semibold text-slate-900">Bản đồ Việt Nam</h2>
                <p className="mt-1 text-sm text-slate-600">
                  Bản đồ nền OpenStreetMap. Điểm bên dưới chỉ xuất hiện khi tin đã xuất bản có
                  toạ độ.
                </p>
              </div>
              <a
                href="https://www.openstreetmap.org/copyright"
                target="_blank"
                rel="noreferrer"
                className="text-xs font-medium text-[#123b70] underline underline-offset-4"
              >
                © OpenStreetMap contributors
              </a>
            </div>
            <iframe
              title="Bản đồ Việt Nam xem trước"
              src="https://www.openstreetmap.org/export/embed.html?bbox=102.1%2C8.1%2C109.5%2C23.5&layer=mapnik"
              className="h-[360px] w-full border border-slate-200 bg-[#f1eee7]"
              loading="lazy"
              referrerPolicy="strict-origin-when-cross-origin"
            />
            {liveResults.some(
              (listing) => listing.latitude !== null && listing.longitude !== null,
            ) && (
              <ul className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {liveResults
                  .filter((listing) => listing.latitude !== null && listing.longitude !== null)
                  .map((listing) => (
                    <li key={listing.listing_id}>
                      <a
                        className="text-sm font-medium text-[#123b70] underline underline-offset-4"
                        href={`https://www.openstreetmap.org/?mlat=${listing.latitude}&mlon=${listing.longitude}#map=17/${listing.latitude}/${listing.longitude}`}
                        target="_blank"
                        rel="noreferrer"
                      >
                        <MapPin className="mr-1 inline size-3.5" />
                        {listing.title} · {listing.district ?? listing.city}
                      </a>
                    </li>
                  ))}
              </ul>
            )}
          </div>
        </section>
      )}

      <section className="mx-auto max-w-7xl px-5 py-10 sm:px-8 lg:px-10 lg:py-14">
        <div className="mb-10">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-xs font-bold tracking-[.16em] text-[#b85e15]">TIN ĐANG MỞ</p>
              <h2 className="mt-2 text-2xl font-semibold tracking-[-0.03em] text-slate-950">
                Phòng trọ đã xuất bản
              </h2>
              <p className="mt-2 text-sm text-slate-600">
                {liveResults.length} tin phù hợp · dữ liệu từ các listing công khai
              </p>
            </div>
          </div>
          {listingsQuery.isLoading ? (
            <div
              className="grid gap-4 md:grid-cols-2 xl:grid-cols-3"
              aria-label="Đang tải tin đăng"
              aria-busy="true"
            >
              {Array.from({ length: 3 }, (_, index) => (
                <div
                  key={index}
                  className="h-72 animate-pulse border border-slate-200 bg-white"
                />
              ))}
            </div>
          ) : listingsQuery.isError ? (
            <div
              role="alert"
              className="border border-rose-200 bg-rose-50 p-5 text-sm text-rose-900"
            >
              Không tải được tin đăng. Kiểm tra kết nối backend rồi thử tải lại.
              <button
                type="button"
                onClick={() => void listingsQuery.refetch()}
                className="ml-2 font-semibold underline underline-offset-4"
              >
                Thử lại
              </button>
            </div>
          ) : liveResults.length ? (
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {liveResults.map((listing) => {
                const cover =
                  listing.media.find(
                    (media) => media.is_cover && media.mime_type.startsWith("image/"),
                  ) ?? listing.media.find((media) => media.mime_type.startsWith("image/"));
                const lowestRent =
                  listing.monthly_rent ??
                  Math.min(...listing.rooms.map((room) => room.monthly_rent));
                return (
                  <article
                    key={listing.listing_id}
                    className="overflow-hidden border border-slate-200 bg-white"
                  >
                    <Link
                      href={`/find-room/listing/${encodeURIComponent(listing.slug)}`}
                      className="group block"
                    >
                      <div className="relative h-56 overflow-hidden bg-[#e9e2d6]">
                        {cover ? (
                          <img
                            src={publicListingMediaUrl(cover.url)}
                            alt={`Ảnh tin ${listing.title}`}
                            className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center text-sm text-slate-500">
                            Chủ trọ chưa thêm ảnh
                          </div>
                        )}
                        <span className="absolute top-4 left-4 bg-white px-3 py-1.5 text-xs font-semibold text-emerald-800">
                          Tin đã xuất bản
                        </span>
                      </div>
                      <div className="p-5">
                        <p className="flex items-center gap-1.5 text-xs text-slate-500">
                          <MapPin className="size-3.5" />
                          {listing.address_line},{" "}
                          {listing.district ? `${listing.district}, ` : ""}
                          {listing.city}
                        </p>
                        <h3 className="mt-3 text-lg font-semibold text-slate-950 group-hover:text-[#123b70]">
                          {listing.title}
                        </h3>
                        <p className="mt-1 text-sm text-slate-600">
                          {listing.name} · {listing.rooms.length} phòng còn nhận yêu cầu
                        </p>
                        <div className="mt-5 flex items-end justify-between gap-3">
                          <p className="font-semibold text-[#123b70]">
                            {formatMonthlyRent(lowestRent)}
                            <span className="ml-1 text-xs font-normal text-slate-500">
                              / tháng
                            </span>
                          </p>
                          <span className="text-xs text-slate-500">
                            {listing.rooms[0]?.area_m2
                              ? `${listing.rooms[0].area_m2} m²`
                              : "Xem chi tiết"}
                          </span>
                        </div>
                      </div>
                    </Link>
                    <div className="border-t border-slate-200 px-5 py-3">
                      <Link
                        href={`/find-room/listing/${encodeURIComponent(listing.slug)}`}
                        className="text-sm font-semibold text-[#123b70] hover:text-[#b85e15]"
                      >
                        Xem chi tiết và gửi yêu cầu{" "}
                        <ArrowRight className="ml-1 inline size-4" />
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="border border-dashed border-slate-300 bg-[#fbfaf7] px-6 py-10 text-center">
              <Search className="mx-auto size-7 text-slate-400" />
              <h3 className="mt-3 text-lg font-semibold text-slate-900">
                Chưa có tin phù hợp
              </h3>
              <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-slate-600">
                Tin chỉ xuất hiện sau khi chủ trọ tạo listing, gắn phòng trống được công khai,
                thêm media công khai đã xử lý và xuất bản tin.
              </p>
            </div>
          )}
        </div>

        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-2xl font-semibold tracking-[-0.03em] text-slate-950">
              Mẫu giao diện tham khảo
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              {results.length} mẫu phù hợp · dữ liệu minh hoạ, không gửi yêu cầu thật
            </p>
          </div>
          <Link
            href="/register"
            className="text-sm font-semibold text-[#123b70] hover:text-[#b85e15]"
          >
            Bạn là chủ trọ? Tạo tài khoản <ArrowRight className="ml-1 inline size-4" />
          </Link>
        </div>

        {results.length > 0 ? (
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {results.map((listing) => (
              <article
                key={listing.slug}
                className="overflow-hidden border border-slate-200 bg-white"
              >
                <Link href={`/find-room/${listing.slug}`} className="group block">
                  <div className="relative h-56 overflow-hidden bg-[#e9e2d6]">
                    <Image
                      src={listing.image}
                      alt={`${listing.title} — ảnh không gian minh hoạ`}
                      fill
                      sizes="(min-width: 1280px) 33vw, (min-width: 768px) 50vw, 100vw"
                      className="object-cover transition duration-500 group-hover:scale-[1.03]"
                    />
                    <span className="absolute top-4 left-4 bg-white px-3 py-1.5 text-xs font-semibold text-[#8b541b]">
                      Mẫu minh hoạ
                    </span>
                  </div>
                  <div className="p-5">
                    <p className="flex items-center gap-1.5 text-xs text-slate-500">
                      <MapPin className="size-3.5" /> {listing.addressLabel}
                    </p>
                    <h3 className="mt-3 text-lg font-semibold text-slate-950 group-hover:text-[#123b70]">
                      {listing.title}
                    </h3>
                    <div className="mt-5 flex items-end justify-between gap-3">
                      <p className="font-semibold text-[#123b70]">
                        {formatMonthlyRent(listing.price)}
                        <span className="ml-1 text-xs font-normal text-slate-500">
                          / tháng · ví dụ
                        </span>
                      </p>
                      <span className="text-xs text-slate-500">{listing.area} m²</span>
                    </div>
                  </div>
                </Link>
                <div className="border-t border-slate-200 px-5 py-3">
                  <Link
                    href={`/find-room/${listing.slug}`}
                    className="text-sm font-semibold text-[#123b70] hover:text-[#b85e15]"
                  >
                    Xem trang chi tiết <ArrowRight className="ml-1 inline size-4" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="border border-dashed border-slate-300 bg-[#fbfaf7] px-6 py-14 text-center">
            <Search className="mx-auto size-7 text-slate-400" />
            <h3 className="mt-4 text-lg font-semibold text-slate-900">Không có mẫu phù hợp</h3>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-600">
              Thử đổi khu vực, loại hình hoặc mức giá. Danh sách này chỉ dùng để xem trước giao
              diện, chưa truy vấn tin đăng thật.
            </p>
          </div>
        )}
      </section>
    </>
  );
}
