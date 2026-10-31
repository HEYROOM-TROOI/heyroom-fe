import { NextRequest, NextResponse } from "next/server";
import createIntlMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";
import { isAppLocale } from "./i18n/routing";

const WORKSPACES = ["admin", "owner", "staff", "tenant"] as const;

function isWorkspace(value: string | undefined): value is (typeof WORKSPACES)[number] {
  return value !== undefined && WORKSPACES.includes(value as (typeof WORKSPACES)[number]);
}

const intlMiddleware = createIntlMiddleware(routing);

export function proxy(request: NextRequest) {
  // Workspace detection runs BEFORE the intl middleware response is returned.
  // The locale prefix (vi/en) is skipped so /vi/admin/rooms and /admin/rooms
  // both resolve to the `admin` workspace and keep the x-heyroom-workspace
  // header contract used by (dashboard)/layout.tsx (FE-I18N-01 §5.1).
  const segments = request.nextUrl.pathname.split("/").filter(Boolean);
  const unprefixed = isAppLocale(segments[0]) ? segments.slice(1) : segments;
  const workspace = isWorkspace(unprefixed[0])
    ? unprefixed[0]
    : unprefixed[0] === "dashboard" && isWorkspace(unprefixed[1])
      ? unprefixed[1]
      : null;

  const intlResponse = intlMiddleware(request);

  // Redirects already carry the locale; the header is attached on the next
  // hop when the prefixed URL is re-dispatched through this middleware.
  if (intlResponse.headers.has("location")) return intlResponse;

  if (!workspace) return intlResponse;

  // Merge the workspace header into the request seen by the server render,
  // while preserving any response headers (e.g. Set-Cookie) from next-intl.
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-heyroom-workspace", workspace);
  const response = NextResponse.next({ request: { headers: requestHeaders } });
  const cookie = intlResponse.headers.get("set-cookie");
  if (cookie) response.headers.set("set-cookie", cookie);
  return response;
}

export const config = {
  // Run on every page-like path; keep /api, Next internals, health and
  // static assets (files with a dot) outside locale handling.
  matcher: ["/((?!api|_next|_vercel|.*\\..*).*)"],
};
