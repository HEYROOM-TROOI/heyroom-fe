import type { Metadata } from "next";
import { FindRoomResults } from "@/app/find-room/FindRoomResults";
import { PublicSiteFooter } from "@/components/public-site/PublicSiteFooter";
import { PublicSiteHeader } from "@/components/public-site/PublicSiteHeader";

export const metadata: Metadata = {
  title: "Tìm trọ",
  description: "Tìm phòng trọ, studio và nhà thuê theo khu vực và mức giá trên HeyRoom.",
  robots: { index: false, follow: false },
};

type SearchValue = string | string[] | undefined;

function first(value: SearchValue): string {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

export default async function FindRoomPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, SearchValue>>;
}) {
  const params = await searchParams;

  return (
    <main className="min-h-screen bg-[#fbfaf7] text-slate-900">
      <PublicSiteHeader />
      <FindRoomResults
        initialFilters={{
          q: first(params.q),
          kind: first(params.kind),
          city: first(params.city),
          maxPrice: first(params.maxPrice),
        }}
      />
      <PublicSiteFooter />
    </main>
  );
}
