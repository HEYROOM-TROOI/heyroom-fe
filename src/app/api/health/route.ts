import { NextResponse } from "next/server";

// Frontend process health only: proves the Next.js server is up and able to
// answer. Backend dependency readiness lives in the BE `/health` endpoint and
// must not be replaced by this route.
export async function GET() {
  return NextResponse.json({
    status: "ok",
    timestamp: new Date().toISOString(),
  });
}
