// Run with Node 22+: node --experimental-strip-types scripts/check-property-access.mjs
import assert from "node:assert/strict";
import { canMutateProperty } from "../src/lib/auth/property-access.ts";

const property = { owner_id: "owner-1" };

assert.equal(
  canMutateProperty({ id: "owner-1", role: "owner", roles: ["owner"] }, property),
  true,
  "the owning Owner may manage the property",
);
assert.equal(
  canMutateProperty({ id: "admin-1", role: "admin", roles: ["admin"] }, property),
  false,
  "Admin remains read-only even if manage:property is present in the permission catalog",
);
assert.equal(
  canMutateProperty({ id: "owner-2", role: "owner", roles: ["owner"] }, property),
  false,
  "an Owner cannot manage another Owner's property",
);
assert.equal(
  canMutateProperty({ id: "owner-1", role: "admin", roles: ["admin", "owner"] }, property),
  true,
  "a multi-role account may manage only a property it owns through its Owner capability",
);

console.log("Property access checks passed (4 cases).");
