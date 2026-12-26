import type { AiGuideId } from "@/api/models/aiGuideId";

// The guides Rumi can give (RUMI-GUIDE 2026-12-25). The assistant only picks which guide to show; the steps and the
// places Rumi points at are fixed here. Every anchor is a `data-rumi="…"` on a page, and its words are in
// messages/assistant-*.json › guide.steps. Checked by scripts/check-rumi-guides.mts.

export type GuideId = NonNullable<AiGuideId>;

const PAGES = {
  find: /^\/find-room$/,
  listing: /^\/find-room\/listing\/[^/]+$/,
  legal: /^\/account\/legal$/,
  rentals: /^\/account\/rentals$/,
  rental: /^\/account\/rentals\/[^/]+$/,
  sign: /^\/account\/contracts\/[^/]+\/sign$/,
  register: /^\/register$/,
  verify: /^\/register\/verify$/,
  forgot: /^\/forgot-password$/,
  // The tenant's own pages; some links inside them leave out the workspace.
  bill: /^(\/tenant)?\/bills\/(?!create$|settings$)[^/]+$/,
  meters: /^(\/tenant)?\/meter-readings$/,
  incidents: /^(\/tenant)?\/incidents$/,
  checkouts: /^(\/tenant)?\/room-checkout-requests$/,
  checkout: /^(\/tenant)?\/room-checkout-requests\/[^/]+$/,
  // Registering as a landlord, then the landlord's own pages.
  apply: /^\/owner-application$/,
  newProperty: /^(\/owner)?\/properties\/create$/,
  newRoom: /^(\/owner)?\/rooms\/create$/,
  newListing: /^(\/owner)?\/property-listings\/create$/,
  requests: /^(\/owner)?\/rentals$/,
  request: /^(\/owner)?\/rentals\/[^/]+$/,
  reminders: /^(\/owner)?\/payment-reminders$/,
};
/** Rumi waits here and goes on once the person has signed in. */
const SIGN_IN_PAGES = /^\/(login|login\/google|register|register\/verify|forgot-password)$/;

export interface GuideParams {
  listingSlug?: string | null | undefined;
  rentalId?: string | null | undefined;
  contractId?: string | null | undefined;
  billId?: string | null | undefined;
  checkoutId?: string | null | undefined;
}
export interface GuideStep {
  anchor: string;
  page: keyof typeof PAGES;
  /** "next": pressing the target is enough to go on. "end": it opens a dialog, so Rumi leaves. */
  onClick?: "next" | "end";
  /** Inside a dialog the step before opens: when the dialog is closed again, Rumi goes back to that step. */
  dialog?: boolean;
  /** Not always on the page; "Next" goes past it when it is missing. */
  optional?: boolean;
  /** Something long to read: Rumi keeps quiet while it is read, and goes on at the end of the page. */
  reading?: boolean;
  /** A result, not something to do: shown without a step number. */
  result?: boolean;
  /** Belongs to the step before: Rumi points at it, but it has no number and no line of its own on the card. */
  part?: boolean;
}

const inquiry = (first: GuideStep[]): GuideStep[] => [
  ...first,
  { anchor: "inquiry-contact", page: "listing" },
  { anchor: "inquiry-submit", page: "listing" },
  { anchor: "inquiry-done", page: "listing", result: true },
];

const LEGAL: GuideStep[] = [
  { anchor: "legal-scan", page: "legal" },
  { anchor: "legal-fields", page: "legal" },
  { anchor: "legal-signature", page: "legal" },
  { anchor: "legal-save", page: "legal" },
];

const GUIDES: Record<GuideId, GuideStep[]> = {
  rent_room: [
    { anchor: "listing-card", page: "find" },
    ...inquiry([
      { anchor: "inquiry-type", page: "listing" },
      { anchor: "inquiry-room", page: "listing" },
    ]),
  ],
  book_viewing: [
    { anchor: "listing-card", page: "find" },
    ...inquiry([
      { anchor: "inquiry-viewing", page: "listing", onClick: "next" },
      { anchor: "inquiry-time", page: "listing" },
    ]),
  ],
  legal_info: LEGAL.map((step) =>
    step.anchor === "legal-save" ? { ...step, onClick: "end" } : step,
  ),
  track_request: [
    { anchor: "rental-open", page: "rentals" },
    { anchor: "rental-steps", page: "rental" },
    { anchor: "rental-now", page: "rental" },
  ],
  sign_contract: [
    { anchor: "sign-read", page: "sign", reading: true },
    { anchor: "sign-now", page: "sign", onClick: "end" },
  ],
  pay_move_in: [
    { anchor: "pay-amount", page: "rental" },
    { anchor: "pay-qr", page: "rental" },
    { anchor: "pay-report", page: "rental", onClick: "end" },
  ],
  create_account: [
    { anchor: "register-name", page: "register" },
    { anchor: "register-email", page: "register" },
    { anchor: "register-password", page: "register" },
    { anchor: "register-submit", page: "register" },
    { anchor: "verify-code", page: "verify" },
  ],
  reset_password: [
    { anchor: "forgot-email", page: "forgot" },
    { anchor: "forgot-code", page: "forgot" },
    { anchor: "forgot-save", page: "forgot" },
  ],
  pay_bill: [
    { anchor: "bill-amount", page: "bill" },
    // Missing when the landlord has not saved an account to receive money.
    { anchor: "bill-qr", page: "bill", optional: true },
    { anchor: "bill-report", page: "bill", onClick: "end" },
  ],
  send_meter: [
    { anchor: "meter-value", page: "meters" },
    { anchor: "meter-photo", page: "meters" },
    { anchor: "meter-send", page: "meters", onClick: "end" },
  ],
  report_incident: [
    { anchor: "incident-new", page: "incidents", onClick: "next" },
    { anchor: "incident-type", page: "incidents", dialog: true },
    { anchor: "incident-details", page: "incidents", dialog: true },
    { anchor: "incident-send", page: "incidents", dialog: true, onClick: "end" },
  ],
  move_out: [
    { anchor: "checkout-start", page: "checkouts", onClick: "next" },
    { anchor: "checkout-date", page: "checkouts", dialog: true },
    { anchor: "checkout-send", page: "checkouts", dialog: true },
    { anchor: "checkout-steps", page: "checkout" },
    { anchor: "checkout-now", page: "checkout" },
  ],
  // The same five steps as on the page, which opens the one the person has reached.
  become_owner: [
    { anchor: "apply-legal", page: "apply", optional: true },
    ...LEGAL.map((step) => ({ ...step, optional: true, part: true })),
    { anchor: "apply-plan", page: "apply", optional: true },
    { anchor: "apply-phone", page: "apply", optional: true, part: true },
    { anchor: "apply-save", page: "apply", optional: true, part: true },
    { anchor: "apply-sign", page: "apply", optional: true },
    { anchor: "apply-review", page: "apply", optional: true },
    // After approval; missing with the free plan.
    { anchor: "apply-pay", page: "apply", optional: true },
  ],
  add_property: [
    { anchor: "property-model", page: "newProperty", onClick: "next" },
    { anchor: "property-name", page: "newProperty" },
    { anchor: "property-address", page: "newProperty" },
    { anchor: "property-rooms", page: "newProperty" },
    { anchor: "property-save", page: "newProperty", onClick: "end" },
  ],
  add_room: [
    { anchor: "room-place", page: "newRoom" },
    { anchor: "room-name", page: "newRoom" },
    { anchor: "room-rent", page: "newRoom" },
    { anchor: "room-visibility", page: "newRoom" },
    { anchor: "room-save", page: "newRoom", onClick: "end" },
  ],
  post_listing: [
    { anchor: "listing-place", page: "newListing" },
    { anchor: "listing-title", page: "newListing" },
    { anchor: "listing-description", page: "newListing" },
    { anchor: "listing-contact", page: "newListing" },
    { anchor: "listing-publish", page: "newListing", onClick: "end" },
  ],
  handle_request: [
    { anchor: "request-open", page: "requests" },
    { anchor: "rental-steps", page: "request" },
    { anchor: "request-now", page: "request" },
    // Only while the request has not been answered.
    { anchor: "request-accept", page: "request", optional: true, part: true },
  ],
  remind_payment: [
    { anchor: "unpaid-total", page: "reminders" },
    { anchor: "unpaid-room", page: "reminders" },
    // One or both, depending on what the tenants have reported and on who was reminded a moment ago.
    { anchor: "unpaid-confirm", page: "reminders", optional: true },
    { anchor: "unpaid-remind", page: "reminders", optional: true },
  ],
};

const OWNER_GUIDES = new Set<GuideId>([
  "become_owner",
  "add_property",
  "add_room",
  "post_listing",
  "handle_request",
  "remind_payment",
]);
/** For landlords, many of them older: larger words. */
export const isOwnerGuide = (guide: GuideId) => OWNER_GUIDES.has(guide);

/** The steps with a number: everything the person does, in the words of the card. */
export const numberedSteps = (steps: GuideStep[]) =>
  steps.filter((step) => !step.result && !step.part);

/** The steps left out are the ones already answered: a chosen listing, a known rental, a move-out already announced. */
export function guideSteps(guide: GuideId, params: GuideParams): GuideStep[] {
  return GUIDES[guide].filter(
    ({ page }) =>
      !(page === "find" && params.listingSlug) &&
      !((page === "rentals" || page === "requests") && params.rentalId) &&
      !(page === "checkouts" && params.checkoutId),
  );
}

export function guideHref(guide: GuideId, params: GuideParams): string {
  const rental = params.rentalId ? `/account/rentals/${params.rentalId}` : "/account/rentals";
  switch (guide) {
    case "rent_room":
    case "book_viewing":
      return params.listingSlug
        ? `/find-room/listing/${encodeURIComponent(params.listingSlug)}`
        : "/find-room";
    case "legal_info":
      return params.rentalId
        ? `/account/legal?returnTo=${encodeURIComponent(rental)}`
        : "/account/legal";
    case "sign_contract":
      return params.contractId
        ? `/account/contracts/${params.contractId}/sign?returnTo=${encodeURIComponent(rental)}`
        : rental;
    case "track_request":
    case "pay_move_in":
      return rental;
    case "create_account":
      return "/register";
    case "reset_password":
      return "/forgot-password";
    case "pay_bill":
      return params.billId ? `/tenant/bills/${params.billId}` : "/tenant/bills";
    case "send_meter":
      return "/tenant/meter-readings";
    case "report_incident":
      return "/tenant/incidents";
    case "move_out":
      return params.checkoutId
        ? `/tenant/room-checkout-requests/${params.checkoutId}`
        : "/tenant/room-checkout-requests";
    case "become_owner":
      return "/owner-application";
    case "add_property":
      return "/owner/properties/create";
    case "add_room":
      return "/owner/rooms/create";
    case "post_listing":
      return "/owner/property-listings/create";
    case "handle_request":
      return params.rentalId ? `/owner/rentals/${params.rentalId}` : "/owner/rentals";
    case "remind_payment":
      return "/owner/payment-reminders";
  }
}

export const isStepPage = (step: GuideStep, pathname: string) =>
  PAGES[step.page].test(pathname);
export const isSignInPage = (pathname: string) => SIGN_IN_PAGES.test(pathname);

/**
 * Which step to show now. The current one while its place is on the page (or may still be loading), otherwise the
 * next place further on that is there, otherwise the last earlier one on this page (the person went back, or closed
 * the dialog the step was in).
 */
export function findStep(
  steps: GuideStep[],
  current: number,
  pathname: string,
  isShown: (anchor: string) => boolean,
): number | null {
  const shown = (step: GuideStep) => isStepPage(step, pathname) && isShown(step.anchor);
  if (steps[current] && shown(steps[current])) return current;
  const later = steps.findIndex((step, index) => index > current && shown(step));
  if (later >= 0) return later;
  const step = steps[current];
  if (step && !step.dialog && isStepPage(step, pathname)) return null;
  for (let index = current - 1; index >= 0; index--) if (shown(steps[index]!)) return index;
  return null;
}

/** Where "Next" leads: the following step, past the optional ones that are missing. Null when it is not there yet. */
export function nextStep(
  steps: GuideStep[],
  current: number,
  pathname: string,
  isShown: (anchor: string) => boolean,
): number | null {
  const next = steps.findIndex(
    (step, index) => index > current && (!step.optional || isShown(step.anchor)),
  );
  const step = steps[next];
  return step && isStepPage(step, pathname) && isShown(step.anchor) ? next : null;
}

export interface Box {
  left: number;
  top: number;
  width: number;
  height: number;
}
export const RUMI = 132;
/** Room Rumi and the speech bubble need above a target they stand on. */
const HEADROOM = 410;

/** Beside the target when there is room, otherwise standing on its top edge, pointing down into it. */
export function placeRumi(target: Box, width: number) {
  const right = target.left + target.width;
  const middle = target.top + target.height / 2 - 77;
  if (right + RUMI + 24 < width)
    return { left: right + 20, top: middle, angle: 0, mirror: false, beside: true };
  if (target.left - RUMI - 24 > 0)
    return {
      left: target.left - RUMI - 20,
      top: middle,
      angle: 0,
      mirror: true,
      beside: true,
    };
  return {
    left: Math.max(4, Math.min(right - RUMI, width - RUMI - 8)),
    top: target.top - 120,
    angle: -50,
    mirror: false,
    beside: false,
  };
}

/** How far to scroll so the target, Rumi and the bubble are all on the screen. */
export function scrollNeeded(target: Box, width: number, height: number): number {
  const beside = placeRumi(target, width).beside;
  const wanted = beside
    ? Math.max(200, (height - target.height) / 2)
    : Math.min(HEADROOM, Math.max(150, height - Math.min(target.height, 120) - 24));
  const lowest = beside ? height - Math.min(target.height, height - 200) - 24 : wanted;
  // Already comfortable: leave the page where the person put it.
  if (
    target.top >= (beside ? 200 : HEADROOM - 20) &&
    target.top + target.height <= height - 16
  )
    return 0;
  return target.top - Math.min(wanted, Math.max(lowest, 150));
}
