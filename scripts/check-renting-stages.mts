// Which renting stage an article title lands in on /blog.
// Run: node --experimental-strip-types heyroom-fe/scripts/check-renting-stages.mts
import assert from "node:assert/strict";
import { test } from "node:test";
import { groupByStage, stageOf } from "../src/components/blog/renting-stages.ts";

test("titles go to the stage a renter would look in", () => {
  assert.equal(stageOf("Checklist xem phòng trước khi thuê"), "find");
  assert.equal(stageOf("Checklist 12 việc trước khi đặt cọc trọ"), "sign");
  assert.equal(stageOf("8 điểm kiểm tra an ninh trước khi dọn vào phòng trọ mới"), "moveIn");
  assert.equal(stageOf("Tranh chấp với chủ trọ: từ tăng giá đến giữ cọc"), "live");
  assert.equal(stageOf("HeyRoom ra mắt khu vực Bài viết"), null);
});

test("decomposed accents still match", () => {
  assert.equal(stageOf("Hợp Đồng thuê trọ".normalize("NFD")), "sign");
});

test("stages keep their order and empty ones are dropped", () => {
  const groups = groupByStage(
    [{ title: "Tiền điện" }, { title: "Tìm phòng 1" }, { title: "Tìm phòng 2" }],
    1,
  );
  assert.deepEqual(
    groups.map((group) => [group.key, group.posts.length]),
    [
      ["find", 1],
      ["live", 1],
    ],
  );
});
