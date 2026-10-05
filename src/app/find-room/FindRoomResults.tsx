"use client";

import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useMemo, useState, type FormEvent } from "react";
import { ArrowLeft, ArrowRight, Map, MapPin, Search, SlidersHorizontal } from "lucide-react";
import {
  publicListingMediaUrl,
  usePublicListings,
  type PublicListingFilters,
  type PublicPropertyPage,
  type PublicProperty,
} from "@/lib/api/public-marketplace";

type Filters = {
  q: string;
  kind: string;
  city: string;
  district: string;
  minPrice: string;
  maxPrice: string;
};

const PAGE_SIZE = 12;

function toApiFilters(filters: Filters, page: number): PublicListingFilters {
  const propertyType: Record<string, PublicProperty["property_type"]> = {
    room: "DORM",
    studio: "MINI_APARTMENT",
    house: "HOUSE",
  };
  return {
    page,
    pageSize: PAGE_SIZE,
    ...(filters.q.trim() ? { q: filters.q.trim() } : {}),
    ...(filters.city.trim() ? { city: filters.city.trim() } : {}),
    ...(filters.district.trim() ? { district: filters.district.trim() } : {}),
    ...(propertyType[filters.kind] ? { property_type: propertyType[filters.kind] } : {}),
    ...(filters.minPrice ? { min_rent: Number(filters.minPrice) } : {}),
    ...(filters.maxPrice ? { max_rent: Number(filters.maxPrice) } : {}),
  };
}

function formatMonthlyRent(value: number): string {
  return `${new Intl.NumberFormat("vi-VN").format(value)} ₫`;
}

export function FindRoomResults({
  initialFilters,
  initialPage = 1,
  initialListings,
}: {
  initialFilters: Filters;
  initialPage?: number;
  initialListings?: PublicPropertyPage;
}) {
  const router = useRouter();
  const [draftFilters, setDraftFilters] = useState(initialFilters);
  const [filters, setFilters] = useState(initialFilters);
  const [page, setPage] = useState(initialPage);
  const [mapOpen, setMapOpen] = useState(false);
  const apiFilters = useMemo(() => toApiFilters(filters, page), [filters, page]);
  const listingsQuery = usePublicListings(apiFilters, initialListings);
  const result = listingsQuery.data?.data;
  const listings = result?.rows ?? [];
  const pageCount = Math.max(1, Math.ceil((result?.count ?? 0) / PAGE_SIZE));

  function syncUrl(nextFilters: Filters, nextPage = 1) {
    const params = new URLSearchParams();
    if (nextFilters.q.trim()) params.set("q", nextFilters.q.trim());
    if (nextFilters.kind) params.set("kind", nextFilters.kind);
    if (nextFilters.city.trim()) params.set("city", nextFilters.city.trim());
    if (nextFilters.district.trim()) params.set("district", nextFilters.district.trim());
    if (nextFilters.minPrice) params.set("minPrice", nextFilters.minPrice);
    if (nextFilters.maxPrice) params.set("maxPrice", nextFilters.maxPrice);
    if (nextPage > 1) params.set("page", String(nextPage));
    const query = params.toString();
    router.replace(query ? `/find-room?${query}` : "/find-room", { scroll: false });
  }

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const nextFilters = {
      q: String(formData.get("q") ?? ""),
      kind: String(formData.get("kind") ?? ""),
      city: String(formData.get("city") ?? ""),
      district: String(formData.get("district") ?? ""),
      minPrice: String(formData.get("minPrice") ?? ""),
      maxPrice: String(formData.get("maxPrice") ?? ""),
    };
    setDraftFilters(nextFilters);
    setFilters(nextFilters);
    setPage(1);
    syncUrl(nextFilters);
  }

  function changePage(nextPage: number) {
    const safePage = Math.min(pageCount, Math.max(1, nextPage));
    setPage(safePage);
    syncUrl(filters, safePage);
  }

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
                Xem tin đã xuất bản, thông tin phòng còn nhận yêu cầu và vị trí do chủ trọ cung
                cấp.
              </p>
            </div>
            <button
              type="button"
              aria-expanded={mapOpen}
              aria-controls="find-room-map"
              onClick={() => setMapOpen((open) => !open)}
              className="inline-flex min-h-11 items-center justify-center gap-2 self-start rounded-full border border-[#123b70] px-4 py-2.5 text-sm font-semibold text-[#123b70] transition hover:bg-white md:self-auto"
            >
              <Map className="size-4" /> {mapOpen ? "Ẩn bản đồ" : "Xem bản đồ"}
            </button>
          </div>

          <form
            action="/find-room"
            method="get"
            onSubmit={submitSearch}
            className="mt-7 grid gap-3 border border-[#e8e2d8] bg-white p-4 shadow-[0_16px_35px_-28px_rgba(15,23,42,0.45)] sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr_1fr_1fr_auto] lg:p-5"
          >
            <label className="text-xs font-semibold text-slate-600">
              Từ khoá
              <span className="relative mt-1.5 block">
                <Search className="pointer-events-none absolute top-3 left-3 size-4 text-slate-400" />
                <input
                  name="q"
                  value={draftFilters.q}
                  onChange={(event) =>
                    setDraftFilters((current) => ({ ...current, q: event.target.value }))
                  }
                  placeholder="Tên trọ, đường, khu vực"
                  maxLength={120}
                  className="h-11 w-full border border-slate-300 pr-3 pl-9 text-sm font-normal text-slate-900 outline-none focus:border-[#123b70] focus:ring-2 focus:ring-[#123b70]/20"
                />
              </span>
            </label>
            <label className="text-xs font-semibold text-slate-600">
              Loại hình
              <select
                name="kind"
                value={draftFilters.kind}
                onChange={(event) =>
                  setDraftFilters((current) => ({ ...current, kind: event.target.value }))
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
                value={draftFilters.city}
                onChange={(event) =>
                  setDraftFilters((current) => ({ ...current, city: event.target.value }))
                }
                placeholder="Ví dụ: Hồ Chí Minh"
                maxLength={100}
                className="mt-1.5 h-11 w-full border border-slate-300 px-3 text-sm font-normal text-slate-900 outline-none focus:border-[#123b70] focus:ring-2 focus:ring-[#123b70]/20"
              />
            </label>
            <label className="text-xs font-semibold text-slate-600">
              Quận / huyện
              <input
                name="district"
                value={draftFilters.district}
                onChange={(event) =>
                  setDraftFilters((current) => ({ ...current, district: event.target.value }))
                }
                placeholder="Ví dụ: Bình Thạnh"
                maxLength={100}
                className="mt-1.5 h-11 w-full border border-slate-300 px-3 text-sm font-normal text-slate-900 outline-none focus:border-[#123b70] focus:ring-2 focus:ring-[#123b70]/20"
              />
            </label>
            <label className="text-xs font-semibold text-slate-600">
              Giá từ / tháng
              <input
                name="minPrice"
                type="number"
                min="0"
                max="1000000000"
                step="100000"
                value={draftFilters.minPrice}
                onChange={(event) =>
                  setDraftFilters((current) => ({ ...current, minPrice: event.target.value }))
                }
                placeholder="Không giới hạn"
                className="mt-1.5 h-11 w-full border border-slate-300 px-3 text-sm font-normal text-slate-900 outline-none focus:border-[#123b70] focus:ring-2 focus:ring-[#123b70]/20"
              />
            </label>
            <label className="text-xs font-semibold text-slate-600">
              Giá đến / tháng
              <input
                name="maxPrice"
                type="number"
                min="0"
                max="1000000000"
                step="100000"
                value={draftFilters.maxPrice}
                onChange={(event) =>
                  setDraftFilters((current) => ({ ...current, maxPrice: event.target.value }))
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
        <section
          id="find-room-map"
          aria-label="Bản đồ khu vực Việt Nam"
          className="border-b border-[#e8e2d8] bg-white"
        >
          <div className="mx-auto max-w-7xl px-5 py-6 sm:px-8 lg:px-10">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-semibold text-slate-900">Bản đồ Việt Nam</h2>
                <p className="mt-1 text-sm text-slate-600">
                  Chọn một địa điểm trong kết quả để mở vị trí trên bản đồ.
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
              title="Bản đồ nền Việt Nam"
              src="https://www.openstreetmap.org/export/embed.html?bbox=102.1%2C8.1%2C109.5%2C23.5&layer=mapnik"
              className="h-[360px] w-full border border-slate-200 bg-[#f1eee7]"
              loading="lazy"
              referrerPolicy="strict-origin-when-cross-origin"
            />
            <ul className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {listings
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
            {!listings.some(
              (listing) => listing.latitude !== null && listing.longitude !== null,
            ) && (
              <p className="mt-3 text-sm text-slate-500">
                Các tin trong trang này chưa có tọa độ công khai.
              </p>
            )}
          </div>
        </section>
      )}

      <section className="mx-auto max-w-7xl px-5 py-10 sm:px-8 lg:px-10 lg:py-14">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-bold tracking-[.16em] text-[#b85e15]">TIN ĐANG MỞ</p>
            <h2 className="mt-2 text-2xl font-semibold tracking-[-0.03em] text-slate-950">
              Phòng trọ đã xuất bản
            </h2>
            <p className="mt-2 text-sm text-slate-600" aria-live="polite">
              {listingsQuery.isFetching && result
                ? "Đang cập nhật kết quả…"
                : `${result?.count ?? 0} tin phù hợp`}
            </p>
          </div>
          <Link
            href="/owner-application"
            className="text-sm font-semibold text-[#123b70] hover:text-[#b85e15]"
          >
            Bạn là chủ trọ? Đăng ký với HeyRoom <ArrowRight className="ml-1 inline size-4" />
          </Link>
        </div>

        {listingsQuery.isLoading ? (
          <div
            className="grid gap-4 md:grid-cols-2 xl:grid-cols-3"
            aria-label="Đang tải tin đăng"
            aria-busy="true"
          >
            {Array.from({ length: 6 }, (_, index) => (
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
            Không tải được tin đăng. Kiểm tra kết nối rồi thử lại.
            <button
              type="button"
              onClick={() => void listingsQuery.refetch()}
              className="ml-2 font-semibold underline underline-offset-4"
            >
              Thử lại
            </button>
          </div>
        ) : listings.length ? (
          <>
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {listings.map((listing) => {
                const cover =
                  listing.media.find(
                    (media) => media.is_cover && media.mime_type.startsWith("image/"),
                  ) ?? listing.media.find((media) => media.mime_type.startsWith("image/"));
                const startingRent =
                  listing.monthly_rent ??
                  Math.min(...listing.rooms.map((room) => room.monthly_rent));
                const detailUrl = `/find-room/listing/${encodeURIComponent(listing.slug)}`;
                return (
                  <article
                    key={listing.listing_id}
                    className="overflow-hidden border border-slate-200 bg-white"
                  >
                    <Link href={detailUrl} className="group block">
                      <div className="relative h-56 overflow-hidden bg-[#e9e2d6]">
                        {cover ? (
                          <Image
                            src={publicListingMediaUrl(cover.url)}
                            alt={`Ảnh tin ${listing.title}`}
                            fill
                            unoptimized
                            sizes="(min-width: 1280px) 33vw, (min-width: 768px) 50vw, 100vw"
                            className="object-cover transition duration-500 group-hover:scale-[1.03]"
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
                          <MapPin className="size-3.5" /> {listing.address_line},{" "}
                          {listing.district ? `${listing.district}, ` : ""}
                          {listing.city}
                        </p>
                        <h3 className="mt-3 text-lg font-semibold text-slate-950 group-hover:text-[#123b70]">
                          {listing.title}
                        </h3>
                        <p className="mt-1 text-sm text-slate-600">
                          {listing.name} · {listing.rooms.length} phòng nhận yêu cầu
                        </p>
                        <div className="mt-5 flex items-end justify-between gap-3">
                          <p className="font-semibold text-[#123b70]">
                            {formatMonthlyRent(startingRent)}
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
                        href={detailUrl}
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
            <nav
              aria-label="Phân trang kết quả tìm trọ"
              className="mt-8 flex items-center justify-between border-t border-slate-200 pt-5"
            >
              <button
                type="button"
                onClick={() => changePage(page - 1)}
                disabled={page <= 1}
                className="inline-flex min-h-10 items-center gap-2 rounded-full border border-slate-300 px-4 text-sm font-semibold text-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <ArrowLeft className="size-4" /> Trang trước
              </button>
              <span className="text-sm text-slate-600" aria-live="polite">
                Trang {result?.page ?? page} / {pageCount}
              </span>
              <button
                type="button"
                onClick={() => changePage(page + 1)}
                disabled={page >= pageCount}
                className="inline-flex min-h-10 items-center gap-2 rounded-full border border-slate-300 px-4 text-sm font-semibold text-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Trang sau <ArrowRight className="size-4" />
              </button>
            </nav>
          </>
        ) : (
          <div className="border border-dashed border-slate-300 bg-[#fbfaf7] px-6 py-14 text-center">
            <Search className="mx-auto size-7 text-slate-400" />
            <h3 className="mt-4 text-lg font-semibold text-slate-900">Chưa có tin phù hợp</h3>
            <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-slate-600">
              Thử đổi khu vực hoặc mức giá. Tin chỉ xuất hiện sau khi chủ trọ công khai listing
              và phòng còn nhận yêu cầu.
            </p>
          </div>
        )}
      </section>
    </>
  );
}
