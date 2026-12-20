// Pure helpers of the notification UI (NOTIFICATIONS 2026-12-20).
// Run: node --experimental-strip-types heyroom-fe/scripts/check-notification-helpers.mts
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  categoryOf,
  dayBucket,
  groupByDay,
  inboxParams,
  safeDeepLink,
} from "../src/components/notifications/notification-helpers.ts";

test("unknown or missing groups show as HeyRoom", () => {
  assert.equal(categoryOf("billing"), "billing");
  assert.equal(categoryOf(null), "platform");
  assert.equal(categoryOf("marketing"), "platform");
});

test("only internal links are followed", () => {
  assert.equal(safeDeepLink("/tenant/bills/b1"), "/tenant/bills/b1");
  assert.equal(safeDeepLink("//evil.example"), null);
  assert.equal(safeDeepLink("https://evil.example"), null);
  assert.equal(safeDeepLink(null), null);
});

test("notices are grouped by calendar day", () => {
  const now = new Date(2026, 11, 20, 9, 0);
  assert.equal(dayBucket(new Date(2026, 11, 20, 0, 5).toISOString(), now), "today");
  assert.equal(dayBucket(new Date(2026, 11, 19, 23, 59).toISOString(), now), "yesterday");
  assert.equal(dayBucket(new Date(2026, 11, 18, 12, 0).toISOString(), now), "earlier");
});

test("groupByDay keeps order and drops empty days", () => {
  const now = new Date(2026, 11, 20, 9, 0);
  const rows = [
    { id: "a", created_at: new Date(2026, 11, 20, 8).toISOString() },
    { id: "b", created_at: new Date(2026, 11, 18, 8).toISOString() },
    { id: "c", created_at: new Date(2026, 11, 17, 8).toISOString() },
  ];
  assert.deepEqual(
    groupByDay(rows, now).map((g) => [g.day, g.rows.map((r) => r.id)]),
    [
      ["today", ["a"]],
      ["earlier", ["b", "c"]],
    ],
  );
});

test("the Needs-you tab lists unread actions only; Unread lists every unread notice", () => {
  assert.deepEqual(inboxParams({ tab: "action", locale: "vi", pageSize: 8 }), {
    pageSize: 8,
    locale: "vi",
    level: "action",
    unread_only: "true",
  });
  assert.deepEqual(
    inboxParams({ tab: "unread", locale: "en", pageSize: 20, category: "billing" }),
    { pageSize: 20, locale: "en", unread_only: "true", category: "billing" },
  );
  assert.deepEqual(inboxParams({ tab: "all", locale: "vi", pageSize: 20, category: null }), {
    pageSize: 20,
    locale: "vi",
  });
});
