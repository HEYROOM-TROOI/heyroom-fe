import type { ReactNode } from "react";
import Image from "next/image";
import { headingId } from "@/components/blog/article-headings";
import baseConfig from "@/lib/configs/base";

/**
 * Safe renderer for editorial post bodies (Task 47 §6).
 *
 * The backend stores plain text/Markdown-lite. Everything is rendered as
 * escaped React nodes — raw HTML injection is impossible because React escapes
 * every text node and anchor targets are allow-listed below (C01-13).
 *
 * Supported syntax:
 * - `## `/`### ` line prefixes → h2/h3 headings
 * - `**bold**` spans
 * - `[label](/internal/path)` links — same-origin paths only; the href is
 *   validated against a character allow-list so external, protocol-relative,
 *   `javascript:` or hostile URLs render as plain text instead of a link
 * - `[image:<file_id>]` marker lines → `<figure>` using the approved media
 *   list; markers without a matching approved entry render nothing, so a body
 *   image can never resolve outside its own post.
 */

export interface PostContentMedia {
  file_id: string;
  url: string;
  alt_text: string;
  caption: string | null;
  credit: string | null;
}

/**
 * Anchor targets are restricted to same-origin paths built from an explicit
 * allow-list of URL path characters. The pattern deliberately excludes shell
 * metacharacters — internal blog links only need letters, digits and the
 * common path punctuation below.
 */
const SAFE_HREF_CHARS = /^[\/A-Za-z0-9\-._~:@%,;=+!]+$/;

function isSafeInternalPath(href: string): boolean {
  return href.startsWith("/") && !href.startsWith("//") && SAFE_HREF_CHARS.test(href);
}

const MARKER_LINE =
  /^\[image:([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12})\]$/i;

/** One `[label](/path)` occurrence inside a line of plain text. */
interface LinkMatch {
  label: string;
  href: string;
  index: number;
  length: number;
}

function findInternalLinks(part: string): LinkMatch[] {
  const linkPattern = /\[([^\]\[]+)\]\((\/[\/A-Za-z0-9\-._~:@%,;=+!]*)\)/g;
  return Array.from(part.matchAll(linkPattern)).map((match) => ({
    label: match[1] ?? "",
    href: match[2] ?? "",
    index: match.index ?? 0,
    length: match[0].length,
  }));
}

function renderInline(text: string, keyPrefix: string): ReactNode[] {
  // Split on **bold** spans; keep the delimiters to know which parts are bold.
  const boldParts = text.split(/(\*\*[^*]+\*\*)/g);
  const nodes: ReactNode[] = [];
  boldParts.forEach((part, partIndex) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      nodes.push(<strong key={`${keyPrefix}-b${partIndex}`}>{part.slice(2, -2)}</strong>);
      return;
    }
    let lastIndex = 0;
    for (const link of findInternalLinks(part)) {
      if (link.index > lastIndex) {
        nodes.push(
          <span key={`${keyPrefix}-t${partIndex}-${link.index}`}>
            {part.slice(lastIndex, link.index)}
          </span>,
        );
      }
      if (isSafeInternalPath(link.href)) {
        nodes.push(
          <a
            key={`${keyPrefix}-l${partIndex}-${link.index}`}
            href={link.href}
            className="text-[#123b70] underline decoration-[#123b70]/30 underline-offset-2 hover:decoration-[#123b70]"
          >
            {link.label}
          </a>,
        );
      } else {
        nodes.push(
          <span
            key={`${keyPrefix}-l${partIndex}-${link.index}`}
          >{`[${link.label}](${link.href})`}</span>,
        );
      }
      lastIndex = link.index + link.length;
    }
    if (lastIndex < part.length) {
      nodes.push(<span key={`${keyPrefix}-tail${partIndex}`}>{part.slice(lastIndex)}</span>);
    }
  });
  return nodes;
}

function Figure({ media }: { media: PostContentMedia }) {
  return (
    <figure className="my-2">
      <Image
        src={new URL(media.url, baseConfig.backendDomain).toString()}
        alt={media.alt_text}
        width={1200}
        height={800}
        unoptimized
        loading="lazy"
        sizes="(max-width: 768px) 100vw, 700px"
        className="h-auto w-full rounded-2xl bg-[#e9e2d6] object-cover"
      />
      {(media.caption || media.credit) && (
        <figcaption className="mt-2 text-sm leading-6 text-slate-500">
          {media.caption}
          {media.credit && (
            <span className="block text-xs text-slate-400">{media.credit}</span>
          )}
        </figcaption>
      )}
    </figure>
  );
}

/** Render consecutive non-marker lines as heading/list/paragraph. */
function renderTextBlock(lines: string[], key: string): ReactNode {
  const first = lines[0]!.trim();
  if (lines.length === 1 && first.startsWith("### ")) {
    return (
      <h3 key={`h3-${key}`} className="mt-2 text-xl font-semibold text-slate-950">
        {renderInline(first.slice(4), `h3-${key}`)}
      </h3>
    );
  }
  if (lines.length === 1 && first.startsWith("## ")) {
    return (
      <h2
        key={`h2-${key}`}
        id={headingId(first.slice(3))}
        className="mt-4 scroll-mt-8 text-2xl font-semibold tracking-[-0.01em] text-slate-950"
      >
        {renderInline(first.slice(3), `h2-${key}`)}
      </h2>
    );
  }
  if (lines.every((line) => line.trim().startsWith("- "))) {
    return (
      <ul key={`ul-${key}`} className="flex list-disc flex-col gap-2 pl-6">
        {lines.map((line, lineIndex) => (
          <li key={`li-${key}-${lineIndex}`}>
            {renderInline(line.trim().slice(2), `li-${key}-${lineIndex}`)}
          </li>
        ))}
      </ul>
    );
  }
  return (
    <p key={`p-${key}`}>
      {lines.map((line, lineIndex) => (
        <span key={`line-${key}-${lineIndex}`}>
          {lineIndex > 0 && <br />}
          {renderInline(line.trim(), `line-${key}-${lineIndex}`)}
        </span>
      ))}
    </p>
  );
}

export function PostContent({
  content,
  media = [],
}: {
  content: string;
  media?: PostContentMedia[];
}) {
  const blocks = content.replace(/\r\n/g, "\n").split(/\n{2,}/);
  const nodes: ReactNode[] = [];
  blocks.forEach((block, blockIndex) => {
    const lines = block
      .split("\n")
      .map((line) => line.trim())
      .filter((line) => line.length > 0);
    if (lines.length === 0) return;

    // `[image:<uuid>]` markers render as figures wherever they appear — an
    // author may move the marker line next to its paragraph without blank
    // lines around it. Unknown markers (no approved entry) render nothing.
    let textLines: string[] = [];
    const flush = (suffix: string) => {
      if (textLines.length > 0) {
        nodes.push(renderTextBlock(textLines, `${blockIndex}-${suffix}`));
        textLines = [];
      }
    };
    lines.forEach((line, lineIndex) => {
      const markerId = line.match(MARKER_LINE)?.[1];
      if (!markerId) {
        textLines.push(line);
        return;
      }
      flush(`pre-${lineIndex}`);
      const entry = media.find(
        (item) => item.file_id.toLowerCase() === markerId.toLowerCase(),
      );
      if (entry) nodes.push(<Figure key={`fig-${blockIndex}-${lineIndex}`} media={entry} />);
    });
    flush(`tail-${blockIndex}`);
  });

  return (
    <div className="flex flex-col gap-5 text-[17px] leading-8 text-slate-700">{nodes}</div>
  );
}
