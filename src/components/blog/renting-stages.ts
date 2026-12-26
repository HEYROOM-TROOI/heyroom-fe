/** The four stages a renter goes through, in order, with the words in a title that point to each one. */
const STAGES = [
  { key: "find", words: ["tìm phòng", "tìm trọ", "xem phòng", "giá phòng", "gặp chủ trọ"] },
  { key: "sign", words: ["đặt cọc", "hợp đồng", "khoản phí"] },
  { key: "moveIn", words: ["dọn vào", "nhận phòng", "chuyển trọ"] },
  {
    key: "live",
    words: ["điện", "nước", "hóa đơn", "hoá đơn", "ở ghép", "tranh chấp", "trả phòng"],
  },
] as const;

export type RentingStage = (typeof STAGES)[number]["key"];

/**
 * ponytail: guesses the stage from the title, because posts carry only three broad topics.
 * A title without any of these words is simply left out. If editors need control, add a
 * stage field to the post and read it here.
 */
export function stageOf(title: string): RentingStage | null {
  const text = title.normalize("NFC").toLowerCase();
  return STAGES.find(({ words }) => words.some((word) => text.includes(word)))?.key ?? null;
}

export function groupByStage<T extends { title: string }>(posts: T[], perStage: number) {
  return STAGES.map(({ key }) => ({
    key,
    posts: posts.filter((post) => stageOf(post.title) === key).slice(0, perStage),
  })).filter((stage) => stage.posts.length > 0);
}
