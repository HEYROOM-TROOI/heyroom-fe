import { NextResponse } from "next/server";
import { getAddressKitCommunes } from "@/lib/api/address-kit";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ provinceCode: string }> },
) {
  try {
    const { provinceCode } = await params;
    if (!/^\d{2}$/.test(provinceCode)) {
      return NextResponse.json(
        { message: "Mã tỉnh / thành phố không hợp lệ" },
        { status: 400 },
      );
    }
    const communes = await getAddressKitCommunes(provinceCode, request.signal);
    return NextResponse.json(communes, {
      headers: { "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=604800" },
    });
  } catch {
    return NextResponse.json(
      { message: "Không tải được danh sách phường / xã" },
      { status: 502 },
    );
  }
}
