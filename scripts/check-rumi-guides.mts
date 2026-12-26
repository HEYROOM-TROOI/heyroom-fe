// Rumi's live guides (RUMI-GUIDE 2026-12-25): every place Rumi points at exists in the code and has words in both
// languages, and Rumi follows the person through the pages.
// Run: node --experimental-strip-types heyroom-fe/scripts/check-rumi-guides.mts
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import {
  findStep,
  guideHref,
  guideSteps,
  isStepPage,
  nextStep,
  numberedSteps,
  placeRumi,
  scrollNeeded,
} from "../src/components/guide/rumi-guides.ts";

const src = join(import.meta.dirname, "../src");
const code = readdirSync(src, { recursive: true, encoding: "utf8" })
  .filter((file) => file.endsWith(".tsx"))
  .map((file) => readFileSync(join(src, file), "utf8"))
  .join("\n");
const guides = [
  "rent_room",
  "book_viewing",
  "legal_info",
  "track_request",
  "sign_contract",
  "pay_move_in",
  "create_account",
  "reset_password",
  "pay_bill",
  "send_meter",
  "report_incident",
  "move_out",
  "become_owner",
  "add_property",
  "add_room",
  "post_listing",
  "handle_request",
  "remind_payment",
] as const;
const ids = {
  listingSlug: "phong-a",
  rentalId: "r1",
  contractId: "c1",
  billId: "b1",
  checkoutId: "o1",
};

test("every place exists on a page and has a name and a sentence in both languages", () => {
  for (const locale of ["vi", "en"]) {
    const file = join(src, `i18n/messages/assistant-${locale}.json`);
    const { guide: words } = JSON.parse(readFileSync(file, "utf8"));
    for (const guide of guides) {
      assert.ok(words.title[guide], `${locale} title ${guide}`);
      for (const { anchor } of guideSteps(guide, {})) {
        const attribute = new RegExp(`data-rumi=(?:"${anchor}"|\\{[^}]*"${anchor}"[^}]*\\})`);
        assert.match(code, attribute, `no data-rumi="${anchor}" on any page`);
        assert.ok(
          words.steps[anchor]?.name && words.steps[anchor]?.say,
          `${locale} ${anchor}`,
        );
      }
    }
  }
});

test("a guide opens on the page of its first step", () => {
  for (const guide of guides)
    for (const params of [ids, { listingSlug: "phong-a" }]) {
      if (
        !("rentalId" in params) &&
        ["sign_contract", "pay_move_in", "pay_bill"].includes(guide)
      )
        continue;
      const path = guideHref(guide, params).split("?")[0]!;
      assert.ok(isStepPage(guideSteps(guide, params)[0]!, path), `${guide} → ${path}`);
    }
});

test("Rumi follows the person: next page, receipt, and back again", () => {
  const steps = guideSteps("rent_room", {});
  const listing = "/find-room/listing/phong-a";
  const at =
    (...shown: string[]) =>
    (anchor: string) =>
      shown.includes(anchor);
  assert.equal(findStep(steps, 0, "/find-room", at("listing-card")), 0);
  assert.equal(findStep(steps, 0, listing, at("inquiry-type", "inquiry-room")), 1);
  assert.equal(findStep(steps, 4, listing, at("inquiry-done")), 5);
  assert.equal(findStep(steps, 3, "/find-room", at("listing-card")), 0);
  assert.equal(findStep(steps, 1, listing, at()), null);
  assert.equal(findStep(steps, 3, "/login", at("listing-card")), null);
  // A field that disappears is not a reason to go backwards on the same page.
  const viewing = guideSteps("book_viewing", ids);
  assert.equal(findStep(viewing, 1, listing, at("inquiry-viewing")), null);
});

test("dialogs, missing places, and pages with or without the workspace", () => {
  const at =
    (...shown: string[]) =>
    (anchor: string) =>
      shown.includes(anchor);
  const incident = guideSteps("report_incident", {});
  const page = "/tenant/incidents";
  assert.equal(findStep(incident, 0, page, at("incident-type", "incident-send")), 1);
  // Closed without sending: back to the button that opens the dialog.
  assert.equal(findStep(incident, 2, page, at("incident-new")), 0);
  const leaving = guideSteps("move_out", {});
  for (const detail of ["/tenant/room-checkout-requests/x", "/room-checkout-requests/x"])
    assert.equal(findStep(leaving, 2, detail, at("checkout-steps", "checkout-now")), 3);
  assert.equal(guideSteps("move_out", ids)[0]!.anchor, "checkout-steps");
  // No account to receive money: "Next" goes past the QR code. A step that is not there yet is not skipped.
  const bill = guideSteps("pay_bill", ids);
  const billPage = "/tenant/bills/b1";
  assert.equal(nextStep(bill, 0, billPage, at("bill-qr", "bill-report")), 1);
  assert.equal(nextStep(bill, 0, billPage, at("bill-report")), 2);
  assert.equal(nextStep(incident, 0, page, at("incident-new")), null);
  const viewing = guideSteps("book_viewing", ids);
  assert.equal(nextStep(viewing, 0, "/find-room/listing/a", at("inquiry-contact")), null);
  assert.ok(!isStepPage(bill[0]!, "/bills/settings"));
});

test("registering as a landlord: five numbered steps, from wherever the person has got to", () => {
  const at =
    (...shown: string[]) =>
    (anchor: string) =>
      shown.includes(anchor);
  const steps = guideSteps("become_owner", {});
  const page = "/owner-application";
  assert.deepEqual(
    numberedSteps(steps).map((step) => step.anchor),
    ["apply-legal", "apply-plan", "apply-sign", "apply-review", "apply-pay"],
  );
  const step = (anchor: string) => steps.findIndex((item) => item.anchor === anchor);
  assert.equal(findStep(steps, 0, "/account/legal", at("legal-scan")), step("legal-scan"));
  assert.equal(findStep(steps, 0, page, at("apply-plan", "apply-save")), step("apply-plan"));
  assert.equal(
    findStep(steps, step("apply-save"), page, at("apply-sign")),
    step("apply-sign"),
  );
  // Signing leads to HeyRoom's review; the fee comes after it.
  assert.equal(
    findStep(steps, step("apply-sign"), page, at("apply-review")),
    step("apply-review"),
  );
  assert.equal(findStep(steps, 0, "/login", at()), null);
});

test("a landlord's request opens directly when it is known, and answered requests have no accept button", () => {
  assert.equal(guideSteps("handle_request", {})[0]!.anchor, "request-open");
  const steps = guideSteps("handle_request", ids);
  assert.equal(steps[0]!.anchor, "rental-steps");
  for (const page of ["/owner/rentals/r1", "/rentals/r1"])
    assert.equal(
      nextStep(steps, 1, page, (anchor) => anchor !== "request-accept"),
      null,
    );
  // The tenant's page of the same rental is not the landlord's.
  assert.ok(!isStepPage(steps[0]!, "/account/rentals/r1"));
});

test("Rumi stays on the screen, beside the target or on top of it", () => {
  for (const width of [360, 375, 808, 1280])
    for (const target of [
      { left: 20, top: 400, width: width - 40, height: 44 },
      { left: width / 2, top: 400, width: 120, height: 44 },
      { left: 12, top: 400, width: 100, height: 44 },
    ]) {
      const spot = placeRumi(target, width);
      assert.ok(
        spot.left >= 0 && spot.left + 132 <= width,
        JSON.stringify({ width, target, spot }),
      );
    }
  // Far below the fold: the page scrolls so that Rumi and the bubble fit above the target.
  const far = { left: 20, top: 2000, width: 335, height: 44 };
  const top = far.top - scrollNeeded(far, 375, 812);
  assert.ok(top >= 280 && top + far.height < 812, String(top));
  assert.equal(scrollNeeded({ ...far, top: 420 }, 375, 812), 0);
});
