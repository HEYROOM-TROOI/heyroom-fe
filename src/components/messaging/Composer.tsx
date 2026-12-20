"use client";

import { useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { MessageSquareText, Paperclip, SendHorizonal, X } from "lucide-react";
import { uploadMultipleFiles } from "@/api/endpoints/files";
import { toast } from "@/lib/utils/toast";
import { useRealtime } from "@/lib/realtime/use-realtime";
import { apiErrorOf, useQuickReplies, useSendMessage } from "@/lib/api/messaging";

const MAX_LENGTH = 2000;
const MAX_FILES = 5;
const MAX_FILE_BYTES = 10 * 1024 * 1024;
const ALLOWED = ["image/jpeg", "image/png", "image/webp", "application/pdf"];
const TYPING_EVERY_MS = 3000;

const iconButton =
  "inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-[#123b70] transition hover:bg-[#edf3fb] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70] disabled:cursor-not-allowed disabled:opacity-50";

/** Message input (AssistantChat's composer): Enter sends, Shift+Enter breaks the line, "/" opens quick replies. */
export function Composer({
  conversationId,
  canUseQuickReplies,
}: {
  conversationId: string;
  canUseQuickReplies: boolean;
}) {
  const t = useTranslations("messaging.composer");
  const [text, setText] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  // The last send that failed: retrying the same text and files reuses its id (the server then
  // returns the message if it did commit) and its uploaded files.
  const [failed, setFailed] = useState<{
    clientMessageId: string;
    body: string;
    files: File[];
    fileIds: string[];
  } | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const textarea = useRef<HTMLTextAreaElement>(null);
  const lastTyping = useRef(0);
  const send = useSendMessage(conversationId);
  const { sendTyping } = useRealtime();
  const replies = useQuickReplies(canUseQuickReplies && pickerOpen);

  const addFiles = (picked: FileList | null) => {
    const next = [...files];
    for (const file of Array.from(picked ?? [])) {
      if (!ALLOWED.includes(file.type)) {
        toast.error(t("fileType"));
        continue;
      }
      if (file.size > MAX_FILE_BYTES) {
        toast.error(t("fileTooLarge"));
        continue;
      }
      if (next.length >= MAX_FILES) {
        toast.error(t("tooManyFiles"));
        break;
      }
      next.push(file);
    }
    setFiles(next);
  };

  const submit = async () => {
    const body = text.trim();
    if ((!body && !files.length) || busy) return;
    setBusy(true);
    const retry = failed && failed.body === body && failed.files === files ? failed : null;
    let fileIds: string[] = retry?.fileIds ?? [];
    try {
      if (files.length && !retry) {
        const uploaded = await uploadMultipleFiles({ files });
        fileIds = (uploaded.data ?? []).map((file) => file.id).filter(Boolean) as string[];
      }
    } catch (error) {
      toast.apiError(error, t("uploadFailed"));
      setBusy(false);
      return;
    }
    const clientMessageId = retry?.clientMessageId ?? crypto.randomUUID();
    const sentFiles = files;
    setText("");
    setFiles([]);
    send.mutate(
      {
        client_message_id: clientMessageId,
        body: body || undefined,
        file_ids: fileIds.length ? fileIds : undefined,
      },
      {
        onSuccess: () => setFailed(null),
        onError: (error) => {
          setText(body);
          setFiles(sentFiles);
          setFailed({ clientMessageId, body, files: sentFiles, fileIds });
          toast.error(
            apiErrorOf(error).code === "TOO_MANY_REQUESTS"
              ? t("rateLimited")
              : t("sendFailed"),
          );
        },
        onSettled: () => {
          setBusy(false);
          textarea.current?.focus();
        },
      },
    );
  };

  return (
    <div className="sticky bottom-0 shrink-0 border-t border-[#e8e2d8] bg-[#fffefa] p-3 sm:p-4">
      {files.length ? (
        <ul className="mb-2 flex flex-wrap gap-2">
          {files.map((file, index) => (
            <li
              key={`${file.name}-${index}`}
              className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-xs text-slate-700"
            >
              {file.name}
              <button
                type="button"
                aria-label={file.name}
                onClick={() => setFiles(files.filter((_, i) => i !== index))}
                className="rounded p-0.5 hover:bg-slate-200"
              >
                <X className="size-3" aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      ) : null}
      {pickerOpen && canUseQuickReplies ? (
        <ul
          role="listbox"
          aria-label={t("quickReplies")}
          className="mb-2 max-h-48 overflow-y-auto rounded-xl border border-[#e8e2d8] bg-white p-1"
        >
          {(replies.data?.items ?? []).map((reply) => (
            <li key={reply.id}>
              <button
                type="button"
                role="option"
                aria-selected={false}
                className="block w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-slate-50"
                onClick={() => {
                  setText((current) =>
                    (current.replace(/\/$/, "") + reply.body).slice(0, MAX_LENGTH),
                  );
                  setPickerOpen(false);
                  textarea.current?.focus();
                }}
              >
                <span className="font-semibold text-slate-800">{reply.title}</span>
                <span className="block truncate text-xs text-slate-500">{reply.body}</span>
              </button>
            </li>
          ))}
        </ul>
      ) : null}
      <div className="flex items-stretch gap-2">
        <input
          ref={fileInput}
          type="file"
          multiple
          accept={ALLOWED.join(",")}
          className="hidden"
          onChange={(event) => {
            addFiles(event.target.files);
            event.target.value = "";
          }}
        />
        <button
          type="button"
          className={iconButton}
          aria-label={t("attach")}
          onClick={() => fileInput.current?.click()}
          disabled={busy}
        >
          <Paperclip className="size-5" aria-hidden />
        </button>
        {canUseQuickReplies ? (
          <button
            type="button"
            className={iconButton}
            aria-label={t("quickReplies")}
            aria-expanded={pickerOpen}
            onClick={() => setPickerOpen((v) => !v)}
          >
            <MessageSquareText className="size-5" aria-hidden />
          </button>
        ) : null}
        <div className="flex min-w-0 flex-1 flex-col">
          <textarea
            ref={textarea}
            value={text}
            rows={1}
            maxLength={MAX_LENGTH}
            placeholder={t("placeholder")}
            aria-label={t("placeholder")}
            onChange={(event) => {
              const value = event.target.value;
              setText(value);
              if (
                canUseQuickReplies &&
                value.endsWith("/") &&
                (value.length === 1 || /\s\/$/.test(value))
              )
                setPickerOpen(true);
              const now = Date.now();
              if (value && now - lastTyping.current > TYPING_EVERY_MS) {
                lastTyping.current = now;
                sendTyping(conversationId);
              }
            }}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey) {
                event.preventDefault();
                void submit();
              }
            }}
            className="min-h-11 min-w-0 flex-1 resize-none rounded-xl border border-[#e8e2d8] bg-white px-3.5 py-2.5 text-sm leading-5 text-slate-800 transition outline-none placeholder:text-slate-400 focus:border-[#123b70]"
          />
          {text.length > MAX_LENGTH - 200 ? (
            <span className="mt-1 text-right text-[11px] text-slate-500">
              {t("tooLong", { left: MAX_LENGTH - text.length })}
            </span>
          ) : null}
        </div>
        <button
          type="button"
          onClick={() => void submit()}
          disabled={busy || (!text.trim() && !files.length)}
          aria-label={t("send")}
          className="inline-flex w-12 shrink-0 items-center justify-center rounded-xl bg-[#123b70] text-white transition hover:bg-[#0e2f59] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <SendHorizonal className="size-5" aria-hidden />
        </button>
      </div>
    </div>
  );
}
