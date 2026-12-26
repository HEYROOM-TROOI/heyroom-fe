/** Which phone and browser this is, and when to invite. No imports, so scripts/check-pwa.mts can run it. */

export type InstallWay =
  /** The browser gave us its install dialog. */
  | "dialog"
  /** iPhone or iPad: only the person can add it, from the Share menu. */
  | "ios"
  /** Inside Zalo, Facebook…: cannot install there, open a real browser first. */
  | "in-app-android"
  | "in-app-ios";

// Zalo's own mark in the user agent has no official documentation; "; wv)" also covers Android apps that
// use the system WebView unchanged.
const IN_APP =
  /Zalo|FBAN|FBAV|FB_IAB|Instagram|TikTok|musical_ly|BytedanceWebview|\bLine\/|; wv\)/i;

export function phoneOf(userAgent: string, touchPoints = 0): "android" | "ios" | null {
  if (/Android/i.test(userAgent)) return "android";
  if (/iPhone|iPad|iPod/.test(userAgent)) return "ios";
  // iPadOS calls itself a Mac; no Mac has a touch screen.
  if (/Macintosh/.test(userAgent) && touchPoints > 1) return "ios";
  return null;
}

export function installWay(
  userAgent: string,
  touchPoints: number,
  hasDialog: boolean,
): InstallWay | null {
  const phone = phoneOf(userAgent, touchPoints);
  if (!phone) return null;
  if (IN_APP.test(userAgent)) return phone === "ios" ? "in-app-ios" : "in-app-android";
  if (phone === "ios") return "ios";
  // An Android browser without the event either cannot install or has HeyRoom already.
  return hasDialog ? "dialog" : null;
}

/** Hands the current page to the phone's default browser from inside another Android app. */
export function androidBrowserLink(href: string): string {
  const url = new URL(href);
  const fallback = encodeURIComponent(href);
  return `intent://${url.host}${url.pathname}${url.search}#Intent;scheme=${url.protocol.slice(0, -1)};action=android.intent.action.VIEW;category=android.intent.category.BROWSABLE;S.browser_fallback_url=${fallback};end`;
}

export interface InviteState {
  /** Pages seen since the last invitation. */
  views: number;
  /** How many times "Later" was chosen. */
  later: number;
  /** Not before this time (ms). */
  until: number;
  /** Said to be on the home screen already. */
  done: boolean;
}

export const FRESH: InviteState = { views: 0, later: 0, until: 0, done: false };
export const PAGES_BEFORE_INVITE = 3;
const DAY = 24 * 60 * 60 * 1000;
/** Rest after each "Later": a few days, a week, then once a month. */
const REST_DAYS = [3, 7, 30];

export const shouldInvite = (state: InviteState, now: number): boolean =>
  !state.done && state.views >= PAGES_BEFORE_INVITE && now >= state.until;

export function afterLater(state: InviteState, now: number): InviteState {
  const rest = REST_DAYS[Math.min(state.later, REST_DAYS.length - 1)];
  return { ...state, views: 0, later: state.later + 1, until: now + rest * DAY };
}

/** Money, contracts, signing in, forms halfway through: never interrupt these (paths without the locale). */
const QUIET =
  /^\/(login|register|forgot-password|delete-account|open|print|admin|tenant-invitation|owner-application|assistant)(\/|$)|^\/account\/(legal|contracts|messages)(\/|$)|^(\/owner|\/staff|\/tenant)?\/(bills|payments|invoices|contracts|room-checkout-requests|messages|payment-accounts|subscription|account\/contracts)(\/|$)|\/(new|create|edit|sign)(\/|$)/;

export const isQuietPage = (pathname: string): boolean => QUIET.test(pathname);
