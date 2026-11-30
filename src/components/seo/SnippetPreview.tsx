import { Globe } from "lucide-react";

interface SnippetPreviewProps {
  url: string;
  title?: string | null;
  description?: string | null;
  indexable: boolean;
}

/**
 * Google-style SERP preview. Title truncates ~60 chars like desktop SERPs;
 * description clamps to 2 lines.
 */
export function SnippetPreview({ url, title, description, indexable }: SnippetPreviewProps) {
  const safeTitle = (title ?? "").trim();
  const displayTitle = safeTitle
    ? safeTitle.length > 60
      ? `${safeTitle.slice(0, 60)}…`
      : safeTitle
    : "…";

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <div className="mb-2 flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <span
            aria-hidden="true"
            className="flex size-6 shrink-0 items-center justify-center rounded-full bg-slate-100"
          >
            <Globe className="size-3.5 text-slate-500" />
          </span>
          <span className="truncate text-xs text-slate-600">{url}</span>
        </div>
        <span
          className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium ${
            indexable ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"
          }`}
        >
          {indexable ? "Index, Follow" : "NoIndex"}
        </span>
      </div>
      <p className="truncate text-base leading-snug font-normal text-[#1a0dab]">
        {displayTitle}
      </p>
      <p
        className="mt-1 text-sm leading-snug text-slate-600"
        style={{
          display: "-webkit-box",
          WebkitLineClamp: 2,
          WebkitBoxOrient: "vertical",
          overflow: "hidden",
        }}
      >
        {(description ?? "").trim() || "…"}
      </p>
    </div>
  );
}
