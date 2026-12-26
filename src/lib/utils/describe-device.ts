// Order matters: Edge, Opera and Cốc Cốc also call themselves Chrome, and Chrome calls itself Safari.
const BROWSERS: Array<[RegExp, string]> = [
  [/Edg/, "Edge"],
  [/OPR\//, "Opera"],
  [/coc_coc/i, "Cốc Cốc"],
  [/SamsungBrowser/, "Samsung Internet"],
  [/Firefox|FxiOS/, "Firefox"],
  [/Chrome|CriOS/, "Chrome"],
  [/Safari/, "Safari"],
];
const SYSTEMS: Array<[RegExp, string]> = [
  [/iPhone/, "iPhone"],
  [/iPad/, "iPad"],
  [/Android/, "Android"],
  [/Windows/, "Windows"],
  [/Mac OS X|Macintosh/, "macOS"],
  [/Linux/, "Linux"],
];

/** Browser and system names from a user agent, for people to recognise their own devices. */
export function describeDevice(userAgent: string | null | undefined) {
  const match = (list: Array<[RegExp, string]>) =>
    list.find(([pattern]) => pattern.test(userAgent ?? ""))?.[1] ?? null;
  const system = match(SYSTEMS);
  return {
    browser: match(BROWSERS),
    system,
    handheld: system === "iPhone" || system === "iPad" || system === "Android",
  };
}
