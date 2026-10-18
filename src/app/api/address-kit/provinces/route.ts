import { NextResponse } from "next/server";
import { getAddressKitProvinces } from "@/lib/api/address-kit";

export async function GET(request: Request) {
  try {
    const provinces = await getAddressKitProvinces(request.signal);
    return NextResponse.json(provinces, {
      headers: { "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=604800" },
    });
  } catch {
    return NextResponse.json(
      { message: "Không tải được danh sách tỉnh / thành phố" },
      { status: 502 },
    );
  }
}
