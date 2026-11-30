import assert from "node:assert/strict";
import { renderTemplate, pickLocalized } from "./render-template";

assert.equal(
  renderTemplate("© {year} {site_name}", {
    year: 2026,
    site_name: "HeyRoom",
    company_name: "HR",
  }),
  "© 2026 HeyRoom",
);
assert.equal(
  renderTemplate("{company_name} · {unknown}", {
    year: 2026,
    site_name: "HeyRoom",
    company_name: "HR",
  }),
  "HR · {unknown}",
  "unknown placeholders stay untouched",
);
assert.equal(
  renderTemplate("{site_name}", { year: 2026 }),
  "{site_name}",
  "unset variables stay untouched",
);
assert.equal(renderTemplate("plain text", { year: 2026 }), "plain text");
assert.equal(renderTemplate(null, { year: 2026 }), "");

assert.equal(pickLocalized({ vi: "Xin chào", en: "Hello" }, "vi"), "Xin chào");
assert.equal(pickLocalized({ vi: "Xin chào", en: "Hello" }, "en"), "Hello");
assert.equal(
  pickLocalized({ vi: "Xin chào", en: "Hello" }, "fr"),
  "Xin chào",
  "non-en falls back to vi",
);
assert.equal(pickLocalized({ vi: "   ", en: null }, "vi"), null, "whitespace becomes null");
assert.equal(pickLocalized({ vi: null, en: "" }, "en"), null, "empty becomes null");
assert.equal(pickLocalized(null, "vi"), null);
assert.equal(pickLocalized(undefined, "en"), null);

console.log("render-template + pickLocalized checks pass");
