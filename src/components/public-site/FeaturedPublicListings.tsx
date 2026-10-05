"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowRight, MapPin } from "lucide-react";
import { publicListingMediaUrl, usePublicListings } from "@/lib/api/public-marketplace";

function monthlyRent(value: number) {
  return `${new Intl.NumberFormat("vi-VN").format(value)} ₫`;
}

export function FeaturedPublicListings() {
  const query = usePublicListings({ page: 1, pageSize: 3 });
  const listings = query.data?.data?.rows ?? [];

  if (query.isLoading) {
    return (
      <div
        className="mt-10 grid gap-6 md:grid-cols-3"
        aria-label="Đang tải phòng trọ"
        aria-busy="true"
      >
        {Array.from({ length: 3 }, (_, index) => (
          <div key={index} className="h-80 animate-pulse border border-slate-200 bg-white" />
        ))}
      </div>
    );
  }

  if (query.isError) {
    return (
      <div
        role="alert"
        className="mt-10 border border-rose-200 bg-rose-50 p-5 text-sm text-rose-900"
      >
        Chưa thể tải tin đăng.{" "}
        <button
          type="button"
          onClick={() => void query.refetch()}
          className="font-semibold underline"
        >
          Thử lại
        </button>
      </div>
    );
  }

  if (!listings.length) {
    return (
      <div className="mt-10 border border-dashed border-slate-300 bg-white px-6 py-10 text-center">
        <p className="font-semibold text-slate-900">Chưa có tin đang mở</p>
        <p className="mt-2 text-sm text-slate-600">
          Tin cho thuê sẽ xuất hiện tại đây sau khi chủ trọ đăng và công khai phòng còn trống.
        </p>
      </div>
    );
  }

  return (
    <div className="mt-10 grid gap-6 md:grid-cols-3">
      {listings.map((listing) => {
        const cover =
          listing.media.find(
            (media) => media.is_cover && media.mime_type.startsWith("image/"),
          ) ?? listing.media.find((media) => media.mime_type.startsWith("image/"));
        const rent =
          listing.monthly_rent ?? Math.min(...listing.rooms.map((room) => room.monthly_rent));
        const href = `/find-room/listing/${encodeURIComponent(listing.slug)}`;
        return (
          <article
            key={listing.listing_id}
            className="group overflow-hidden border border-slate-200 bg-white transition-shadow hover:shadow-[0_18px_35px_-24px_rgba(15,23,42,0.55)]"
          >
            <Link href={href} className="block">
              <div className="relative h-56 overflow-hidden bg-[#e9e2d6]">
                {cover ? (
                  <Image
                    src={publicListingMediaUrl(cover.url)}
                    alt={`Ảnh tin ${listing.title}`}
                    fill
                    unoptimized
                    sizes="(min-width: 768px) 33vw, 100vw"
                    className="object-cover transition duration-500 group-hover:scale-[1.03]"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-sm text-slate-500">
                    Chưa có ảnh
                  </div>
                )}
              </div>
              <div className="p-6">
                <p className="flex items-center gap-1.5 text-xs text-slate-500">
                  <MapPin className="size-3.5" />
                  {listing.district ? `${listing.district}, ` : ""}
                  {listing.city}
                </p>
                <h3 className="mt-4 text-lg font-semibold">{listing.title}</h3>
                <p className="mt-1 text-sm text-slate-600">
                  {listing.rooms.length} phòng đang nhận yêu cầu
                </p>
                <p className="mt-5 text-base font-semibold text-[#123b70]">
                  Từ {monthlyRent(rent)}
                  <span className="ml-1 text-xs font-normal text-slate-500">/ tháng</span>
                </p>
              </div>
            </Link>
            <Link
              href={href}
              className="block border-t border-slate-200 px-6 py-3 text-sm font-semibold text-[#123b70] hover:text-[#b85e15]"
            >
              Xem chi tiết <ArrowRight className="ml-1 inline size-4" />
            </Link>
          </article>
        );
      })}
    </div>
  );
}
