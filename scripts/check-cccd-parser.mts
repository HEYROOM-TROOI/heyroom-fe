// Self-check for the CCCD QR parser: node --experimental-strip-types scripts/check-cccd-parser.mts
import assert from "node:assert/strict";
import { parseCccdQr, suggestIssuedPlace } from "../src/lib/identity/cccd.ts";

const parsed = parseCccdQr(
  "075204023864|025987654|Vy Nguyễn Minh Khang|28012004|Nam|1241/64/7, Tổ 121, Khu phố 9, Tam Hiệp, Biên Hòa, Đồng Nai|27122021",
);
assert.deepEqual(parsed, {
  id_number: "075204023864",
  full_name: "Vy Nguyễn Minh Khang",
  date_of_birth: "2004-01-28",
  gender: "MALE",
  permanent_address: "1241/64/7, Tổ 121, Khu phố 9, Tam Hiệp, Biên Hòa, Đồng Nai",
  id_issued_date: "2021-12-27",
  id_issued_place: "Cục Cảnh sát quản lý hành chính về trật tự xã hội",
});
assert.equal(parseCccdQr("079303001122||Lê Thảo Nguyên|04032002|Nữ|45 Trần Phú, Vũng Tàu|15012025|extra")?.gender, "FEMALE");
assert.equal(parseCccdQr("079303001122||Lê Thảo Nguyên|04032002|Nữ|45 Trần Phú|15012025")?.id_issued_place, "Bộ Công an");
assert.equal(parseCccdQr("not a cccd"), null);
assert.equal(parseCccdQr("12345|x|Tên|01012000|Nam|addr|01012021"), null);
assert.equal(suggestIssuedPlace("2019-05-01"), "Cục Cảnh sát ĐKQL cư trú và DLQG về dân cư");
console.log("cccd parser OK");
