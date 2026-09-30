import { NextRequest, NextResponse } from "next/server";

const WORKSPACES = ["admin", "owner", "staff", "tenant"] as const;

function isWorkspace(value: string | undefined): value is (typeof WORKSPACES)[number] {
  return value !== undefined && WORKSPACES.includes(value as (typeof WORKSPACES)[number]);
}

export function proxy(request: NextRequest) {
  const segments = request.nextUrl.pathname.split("/").filter(Boolean);
  const workspace = isWorkspace(segments[0])
    ? segments[0]
    : segments[0] === "dashboard" && isWorkspace(segments[1])
      ? segments[1]
      : null;

  if (!workspace) return NextResponse.next();

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-heyroom-workspace", workspace);
  return NextResponse.next({ request: { headers: requestHeaders } });
}

export const config = {
  matcher: [
    "/admin/:path*",
    "/owner/:path*",
    "/staff/:path*",
    "/tenant/:path*",
    "/dashboard/:path*",
  ],
};
