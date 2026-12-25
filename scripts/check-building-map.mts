// Layout of the 3D building map (BUILDING-MAP 2026-12-26).
// Run: node --experimental-strip-types heyroom-fe/scripts/check-building-map.mts
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  boxFaces,
  debtByRoom,
  groupBlocks,
  layoutBlock,
  paintKey,
  roomBox,
  shortRoomName,
  type MapRoom,
} from "../src/lib/building-map.ts";

const room = (
  name: string,
  floor: number | null,
  building: string | null = null,
): MapRoom => ({
  id: `${building}-${floor}-${name}`,
  property_id: "p1",
  building_id: building,
  name,
  code: name,
  floor,
  status: "VACANT",
});
const many = (count: number, floor: number | null) =>
  Array.from({ length: count }, (_, index) => room(`Phòng ${index + 1}`, floor));

test("each building is its own drawing", () => {
  const blocks = groupBlocks([room("1", 1, "a"), room("2", 1, "b"), room("3", 1, "a")]);
  assert.deepEqual(
    blocks.map((block) => block.rooms.length),
    [2, 1],
  );
});

test("floors go up, rooms follow the number in their name", () => {
  const { levels } = layoutBlock([...many(11, 2), room("Phòng 1", -1), room("Phòng 1", 1)]);
  assert.deepEqual(
    levels.map((level) => level.floor),
    [-1, 1, 2],
  );
  assert.equal(levels[2]?.rooms[1]?.name, "Phòng 2");
  assert.equal(levels[2]?.rooms[10]?.name, "Phòng 11");
});

test("rooms without a floor are listed but not drawn on a guessed floor", () => {
  const mixed = layoutBlock([room("A", 1), room("B", null)]);
  assert.equal(mixed.levels.length, 1);
  assert.equal(mixed.floors.at(-1)?.floor, null);
  assert.equal(layoutBlock(many(3, null)).levels[0]?.placed.length, 3);
});

test("no two rooms share a place and all fit inside the house", () => {
  for (const count of [1, 2, 5, 6, 7, 11, 20, 100]) {
    const plan = layoutBlock([...many(count, 1), room("Phòng 1", 2)]);
    const placed = plan.levels[0]?.placed ?? [];
    assert.equal(new Set(placed.map((p) => `${p.col}:${p.row}`)).size, count);
    for (const p of placed) {
      const box = roomBox(p, plan.rows, 0);
      assert.ok(box.x1 <= plan.width + 1e-9 && box.y1 <= plan.depth + 1e-9, `${count} rooms`);
    }
  }
});

test("the front and side faces meet at the near corner", () => {
  const faces = boxFaces(roomBox({ col: 0, row: 1 }, 1, 0));
  assert.deepEqual(faces.front[1], faces.side[0]);
  assert.deepEqual(faces.top[2], faces.side[0]);
});

test("unpaid rooms: bills add up, late ones stand out, vacant rooms stay vacant", () => {
  const debts = debtByRoom([
    { room_id: "a", remaining_amount: 100, state: "UPCOMING" },
    { room_id: "a", remaining_amount: 50, state: "OVERDUE" },
    { room_id: "b", remaining_amount: 70, state: "REPORTED" },
  ]);
  assert.deepEqual(debts.get("a"), { amount: 150, due: true });
  assert.equal(paintKey("OCCUPIED", debts.get("a"), null), "UNPAID");
  assert.equal(paintKey("OCCUPIED", debts.get("b"), null), "UNPAID_LATER");
  assert.equal(paintKey("VACANT", debts.get("a"), null), "VACANT");
  assert.equal(paintKey("VACANT", debts.get("a"), "UNPAID"), "UNPAID");
  assert.equal(paintKey("OCCUPIED", undefined, "UNPAID"), null);
  assert.equal(paintKey("OCCUPIED", debts.get("a"), "OCCUPIED"), "OCCUPIED");
  assert.equal(paintKey("OCCUPIED", undefined, "VACANT"), null);
});

test("labels stay short enough for a room", () => {
  assert.equal(shortRoomName("Phòng A201"), "A201");
  assert.equal(shortRoomName("1A"), "1A");
  assert.equal(shortRoomName("Studio ban công"), "Studio …");
});
