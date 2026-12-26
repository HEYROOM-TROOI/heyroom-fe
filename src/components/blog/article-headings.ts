/** Anchor for a `## ` heading: plain ASCII, so shared links stay readable. */
export function headingId(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/gi, "d")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

/** The `## ` headings PostContent renders: lines that stand alone in their block. */
export function headingsOf(content: string): Array<{ id: string; label: string }> {
  return content
    .replace(/\r\n/g, "\n")
    .split(/\n{2,}/)
    .map((block) =>
      block
        .split("\n")
        .map((line) => line.trim())
        .filter((line) => line && !/^\[image:[0-9a-f-]+\]$/i.test(line)),
    )
    .filter((lines) => lines.length === 1 && lines[0].startsWith("## "))
    .map(([line]) => ({
      id: headingId(line.slice(3)),
      label: line
        .slice(3)
        .replace(/\*\*/g, "")
        .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1"),
    }));
}
