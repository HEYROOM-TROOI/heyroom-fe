import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import type { PublicPropertyListing } from "@/api/models/publicPropertyListing";
import { Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import baseConfig from "@/lib/configs/base";
import { formatVND } from "@/lib/i18n/format";

async function fetchRooms(): Promise<PublicPropertyListing[]> {
  try {
    const response = await fetch(
      `${baseConfig.backendDomain}/api/v1/public/listings?page=1&pageSize=3`,
      { next: { revalidate: 120 } },
    );
    if (!response.ok) return [];
    const payload = (await response.json()) as {
      data?: { rows?: PublicPropertyListing[] } | null;
    };
    return payload.data?.rows ?? [];
  } catch {
    return [];
  }
}

/** Rooms people can rent right now, next to the articles about renting. */
export async function BlogRooms() {
  const t = await getTranslations("public.blog.rooms");
  const locale = (await getLocale()) as AppLocale;
  const rooms = await fetchRooms();
  return (
    <section
      aria-labelledby="blog-rooms-heading"
      className="rounded-2xl border border-[#e8e2d8] bg-white p-5"
    >
      <h2 id="blog-rooms-heading" className="text-lg font-semibold text-slate-950">
        {t("title")}
      </h2>
      {rooms.length > 0 ? (
        <ul className="mt-2 divide-y divide-[#eee8de]">
          {rooms.map((room) => {
            const photo = room.media.find((item) => item.is_cover) ?? room.media[0];
            const area = room.rooms[0]?.area_m2;
            return (
              <li key={room.listing_id}>
                <Link
                  href={`/find-room/listing/${encodeURIComponent(room.slug)}`}
                  className="group flex gap-3 py-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70]"
                >
                  <span className="relative block h-18 w-24 shrink-0 overflow-hidden rounded-lg bg-[#e9e2d6]">
                    {photo ? (
                      <Image
                        src={new URL(photo.url, baseConfig.backendDomain).toString()}
                        alt=""
                        fill
                        unoptimized
                        sizes="96px"
                        className="object-cover"
                      />
                    ) : null}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="line-clamp-2 text-sm leading-snug font-semibold text-slate-950 transition-colors group-hover:text-[#123b70]">
                      {room.title}
                    </span>
                    <span className="mt-1.5 block text-sm text-slate-600">
                      <span className="text-brand-orange font-semibold">
                        {t("perMonth", { price: formatVND(room.monthly_rent, locale) })}
                      </span>
                      {area ? ` · ${area} m²` : null}
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="mt-2 text-sm leading-6 text-slate-600">{t("fallback")}</p>
      )}
      <Link
        href="/find-room"
        className="hover:text-brand-orange mt-2 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-[#123b70] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70]"
      >
        {t("all")} <ArrowRight className="size-4" aria-hidden />
      </Link>
    </section>
  );
}
