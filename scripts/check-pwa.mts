/** Checks who gets which install sheet and when. Run: node --experimental-strip-types scripts/check-pwa.mts */
import assert from "node:assert/strict";
import {
  FRESH,
  afterLater,
  androidBrowserLink,
  installWay,
  isQuietPage,
  shouldInvite,
} from "../src/lib/pwa/install-rules.ts";

const UA = {
  chrome:
    "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Mobile Safari/537.36",
  iphone:
    "Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Mobile/15E148 Safari/604.1",
  ipad: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Safari/605.1.15",
  windows:
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36",
};
assert.equal(installWay(UA.chrome, 5, true), "dialog");
assert.equal(installWay(UA.chrome, 5, false), null);
assert.equal(installWay(UA.iphone, 5, false), "ios");
assert.equal(installWay(UA.ipad, 5, false), "ios");
assert.equal(installWay(UA.ipad, 0, false), null, "a real Mac");
assert.equal(installWay(UA.windows, 10, true), null, "computers are not invited");
assert.equal(installWay(`${UA.iphone} Zalo iOS/600`, 5, false), "in-app-ios");
assert.equal(installWay(`${UA.iphone} [FBAN/FBIOS;FBAV/500]`, 5, false), "in-app-ios");
assert.equal(
  installWay(UA.chrome.replace("; K)", "; SM-A155F; wv)"), 5, false),
  "in-app-android",
);

assert.equal(
  androidBrowserLink("https://heyroom.id.vn/vi/find-room?q=a b").split("#")[0],
  "intent://heyroom.id.vn/vi/find-room?q=a%20b",
);

const DAY = 86_400_000;
let state = { ...FRESH, views: 2 };
assert.equal(shouldInvite(state, 0), false);
state = { ...state, views: 3 };
assert.equal(shouldInvite(state, 0), true);
for (const [later, days] of [
  [1, 3],
  [2, 7],
  [3, 30],
  [4, 30],
]) {
  state = afterLater(state, 0);
  assert.equal(state.later, later);
  state = { ...state, views: 9 };
  assert.equal(shouldInvite(state, days * DAY - 1), false);
  assert.equal(shouldInvite(state, days * DAY), true);
}
assert.equal(shouldInvite({ ...state, done: true }, 99 * DAY), false);

for (const path of [
  "/login",
  "/owner/bills",
  "/account/contracts/1/sign",
  "/print/receipts/1",
  "/open",
  "/admin/dashboard",
  "/property-listings/1/edit",
  "/tenant/account/contracts",
])
  assert.equal(isQuietPage(path), true, path);
for (const path of [
  "/",
  "/find-room",
  "/find-room/abc",
  "/owner/dashboard",
  "/tenant/dashboard",
  "/account/rentals",
  "/blog",
])
  assert.equal(isQuietPage(path), false, path);

console.log("PWA install rules: OK");
