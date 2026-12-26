// Geometry of the profile picture crop dialog.
// Run: node --experimental-strip-types heyroom-fe/scripts/check-avatar-crop.mts
import assert from "node:assert/strict";
import { test } from "node:test";
import { clampCrop, cropSquare } from "../src/lib/utils/avatar-crop.ts";

const landscape = { width: 1200, height: 800 };

test("untouched photo keeps its centre square", () => {
  assert.deepEqual(cropSquare({ zoom: 1, x: 0, y: 0 }, landscape), {
    x: 200,
    y: 0,
    side: 800,
  });
});

test("dragging the photo right shows its left side", () => {
  const crop = clampCrop({ zoom: 1, x: 9, y: 9 }, landscape);
  assert.deepEqual(cropSquare(crop, landscape), { x: 0, y: 0, side: 800 });
});

test("the crop never leaves the photo, at any zoom", () => {
  for (const size of [landscape, { width: 300, height: 900 }, { width: 50, height: 50 }])
    for (const zoom of [0.2, 1, 2.5, 99])
      for (const x of [-9, -0.3, 0, 0.3, 9])
        for (const y of [-9, 0.1, 9]) {
          const square = cropSquare(clampCrop({ zoom, x, y }, size), size);
          assert.ok(square.x >= -1e-6 && square.y >= -1e-6);
          assert.ok(square.x + square.side <= size.width + 1e-6);
          assert.ok(square.y + square.side <= size.height + 1e-6);
        }
});
