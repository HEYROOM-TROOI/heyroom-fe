import type { ReactNode } from "react";

/**
 * Safe renderer for editorial post bodies.
 *
 * The backend stores plain text/Markdown-lite. Everything is rendered as
 * escaped React nodes — raw HTML from authors is never injected, so no script
 * can execute regardless of what was submitted (C01-13).
 */
function renderInline(text: string, keyPrefix: string): ReactNode[] {
  // Split on **bold** spans; keep the delimiters to know which parts are bold.
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, index) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return <strong key={`${keyPrefix}-b${index}`}>{part.slice(2, -2)}</strong>;
    }
    return <span key={`${keyPrefix}-t${index}`}>{part}</span>;
  });
}

export function PostContent({ content }: { content: string }) {
  const blocks = content.replace(/\r\n/g, "\n").split(/\n{2,}/);
  return (
    <div className="flex flex-col gap-5 text-base leading-8 text-slate-700">
      {blocks.map((block, blockIndex) => {
        const lines = block.split("\n").filter((line) => line.trim().length > 0);
        if (lines.length === 0) return null;
        if (lines.every((line) => line.trim().startsWith("- "))) {
          return (
            <ul key={`ul-${blockIndex}`} className="flex list-disc flex-col gap-2 pl-6">
              {lines.map((line, lineIndex) => (
                <li key={`li-${blockIndex}-${lineIndex}`}>
                  {renderInline(line.trim().slice(2), `li-${blockIndex}-${lineIndex}`)}
                </li>
              ))}
            </ul>
          );
        }
        return (
          <p key={`p-${blockIndex}`}>
            {lines.map((line, lineIndex) => (
              <span key={`line-${blockIndex}-${lineIndex}`}>
                {lineIndex > 0 && <br />}
                {renderInline(line.trim(), `line-${blockIndex}-${lineIndex}`)}
              </span>
            ))}
          </p>
        );
      })}
    </div>
  );
}
