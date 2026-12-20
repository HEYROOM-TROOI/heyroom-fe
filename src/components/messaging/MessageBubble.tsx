"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { AlertTriangle, FileText, MoreHorizontal, Pin } from "lucide-react";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Link } from "@/i18n/navigation";
import { useFormat } from "@/lib/i18n/use-format";
import { toast } from "@/lib/utils/toast";
import baseConfig from "@/lib/configs/base";
import {
  apiErrorOf,
  useDeleteMessage,
  usePinMessage,
  type ChatMessage,
  type ConversationDetail,
  type MessageCard,
} from "@/lib/api/messaging";
import { ReportDialog } from "./ReportDialog";

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70]";

function fileUrl(id: string) {
  return `${(baseConfig.backendDomain ?? "").replace(/\/+$/, "")}/api/v1/files/${id}/content`;
}

/** Listing / rental request / report / page cards inside a message (MessageItem's card pattern). */
function CardView({
  card,
  viewer,
}: {
  card: MessageCard;
  viewer: ConversationDetail["viewer"];
}) {
  const t = useTranslations("messaging.cards");
  const s = card.snapshot as Record<string, unknown>;
  const box = `mt-2 flex flex-col gap-1 border border-[#e8e2d8] bg-[#fffefa] p-3.5 text-left transition hover:border-[#123b70] ${focusRing}`;
  if (card.type === "LISTING") {
    const slug = typeof s.listing_slug === "string" ? s.listing_slug : null;
    const body = (
      <>
        <span className="text-xs text-slate-500">{t("listing")}</span>
        <span className="text-sm font-semibold text-slate-900">{String(s.title ?? "")}</span>
        {s.monthly_rent ? (
          <span className="text-xs font-semibold text-[#b85e15]">
            {Number(s.monthly_rent).toLocaleString("vi-VN")} ₫
          </span>
        ) : null}
      </>
    );
    return slug ? (
      <Link href={`/find-room/listing/${slug}`} className={box}>
        {body}
      </Link>
    ) : (
      <div className={box}>{body}</div>
    );
  }
  if (card.type === "RENTAL_REQUEST") {
    const links = (s.links ?? {}) as { applicant?: string; owner?: string };
    const href = viewer === "subject" ? links.applicant : links.owner;
    const status = String(s.status ?? "CREATED");
    return (
      <div className={box}>
        <span className="text-xs text-slate-500">{t("rentalRequest")}</span>
        <span className="text-sm font-semibold text-slate-900">
          {t.has(`rentalStatus.${status}`) ? t(`rentalStatus.${status}`) : status}
        </span>
        {href ? (
          <Link href={href} className="text-xs font-semibold text-[#123b70] hover:underline">
            {t("openProcess")}
          </Link>
        ) : null}
      </div>
    );
  }
  if (card.type === "REPORT") {
    return (
      <div className={box}>
        <span className="text-xs text-slate-500">{t("report")}</span>
        {s.excerpt ? (
          <span className="text-sm text-slate-800">“{String(s.excerpt)}”</span>
        ) : null}
      </div>
    );
  }
  if (card.type === "PAGE") {
    return (
      <div className={box}>
        <span className="text-xs text-slate-500">{t("page")}</span>
        <span className="text-sm text-slate-800">{String(s.title ?? s.url ?? "")}</span>
      </div>
    );
  }
  return null;
}

export function MessageBubble({
  message,
  conversation,
  seen,
}: {
  message: ChatMessage;
  conversation: ConversationDetail;
  seen: boolean;
}) {
  const t = useTranslations("messaging");
  const fmt = useFormat();
  const [menuOpen, setMenuOpen] = useState(false);
  const [reporting, setReporting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const pin = usePinMessage();
  const remove = useDeleteMessage();

  if (message.sender_kind === "SYSTEM" && !message.card) {
    return (
      <p className="mx-auto max-w-md text-center text-xs text-slate-500" role="note">
        {message.body}
      </p>
    );
  }

  const mine = message.mine;
  const isGroup = conversation.kind === "PROPERTY_GROUP";
  const manager = conversation.viewer === "owner" || conversation.viewer === "staff";
  const reviewer = conversation.viewer === "report_reviewer";
  const canReport =
    !mine &&
    !message.deleted &&
    !message.pending &&
    conversation.kind !== "SUPPORT" &&
    !reviewer;
  const canPin = isGroup && manager && !message.deleted && !message.pending;
  const canDelete =
    !message.deleted &&
    !message.pending &&
    ((isGroup && manager) ||
      reviewer ||
      (conversation.kind === "SUPPORT" && conversation.viewer === "admin"));
  const hasMenu = canReport || canPin || canDelete;
  const warning = message.flags?.bank_warning;

  const deletedText =
    message.deleted_by_role === "owner" || message.deleted_by_role === "staff"
      ? t("conversation.deletedByOwner")
      : message.deleted_by_role === "admin"
        ? t("conversation.deletedByAdmin")
        : t("conversation.deleted");

  return (
    <div className={mine ? "flex flex-col items-end" : "flex flex-col items-start"}>
      {!mine && message.sender_label ? (
        <span className="mb-1 px-1 text-xs text-slate-500">{message.sender_label}</span>
      ) : null}
      <div className="group flex max-w-[85%] items-start gap-1 sm:max-w-[70%]">
        <div
          className={
            message.deleted
              ? "rounded-2xl border border-dashed border-slate-300 px-4 py-2.5 text-sm text-slate-500 italic"
              : mine
                ? "rounded-2xl rounded-br-sm bg-[#123b70] px-4 py-3 text-sm leading-6 text-white"
                : "rounded-2xl rounded-bl-sm border border-[#e8e2d8] bg-[#fffefa] px-4 py-3 text-sm leading-6 text-slate-800"
          }
        >
          {message.deleted ? (
            deletedText
          ) : (
            <>
              {message.pinned_at ? (
                <span className="mb-1 inline-flex items-center gap-1 text-xs opacity-80">
                  <Pin className="size-3" aria-hidden /> {t("conversation.pinnedLabel")}
                </span>
              ) : null}
              {message.body ? (
                <p className="break-words whitespace-pre-line">{message.body}</p>
              ) : null}
              {message.files.length ? (
                <ul className="mt-2 flex flex-wrap gap-2">
                  {message.files.map((file) =>
                    file.mime_type.startsWith("image/") ? (
                      <li key={file.id}>
                        <a
                          href={fileUrl(file.id)}
                          target="_blank"
                          rel="noreferrer"
                          className={focusRing}
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element -- private file served by the API */}
                          <img
                            src={fileUrl(file.id)}
                            alt={file.name}
                            className="max-h-48 rounded-xl object-cover"
                          />
                        </a>
                      </li>
                    ) : (
                      <li key={file.id}>
                        <a
                          href={fileUrl(file.id)}
                          target="_blank"
                          rel="noreferrer"
                          className={`inline-flex items-center gap-1.5 rounded-lg bg-white/80 px-2.5 py-1.5 text-xs text-slate-700 ${focusRing}`}
                        >
                          <FileText className="size-4" aria-hidden /> {file.name}
                        </a>
                      </li>
                    ),
                  )}
                </ul>
              ) : null}
              {message.card ? (
                <CardView card={message.card} viewer={conversation.viewer} />
              ) : null}
            </>
          )}
        </div>
        {hasMenu ? (
          <div className="relative">
            <button
              type="button"
              aria-label={t("menu.open")}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((v) => !v)}
              className={`inline-flex size-8 items-center justify-center rounded-full text-slate-400 opacity-100 transition hover:bg-slate-100 hover:text-slate-700 sm:opacity-0 sm:group-hover:opacity-100 ${focusRing}`}
            >
              <MoreHorizontal className="size-4" aria-hidden />
            </button>
            {menuOpen ? (
              <div
                role="menu"
                className="absolute z-10 mt-1 min-w-36 rounded-xl border border-[#e8e2d8] bg-white p-1 text-sm shadow-lg"
                onMouseLeave={() => setMenuOpen(false)}
              >
                {canReport ? (
                  <button
                    type="button"
                    role="menuitem"
                    className="block w-full rounded-lg px-3 py-2 text-left hover:bg-slate-50"
                    onClick={() => {
                      setMenuOpen(false);
                      setReporting(true);
                    }}
                  >
                    {t("menu.report")}
                  </button>
                ) : null}
                {canPin ? (
                  <button
                    type="button"
                    role="menuitem"
                    className="block w-full rounded-lg px-3 py-2 text-left hover:bg-slate-50"
                    onClick={() => {
                      setMenuOpen(false);
                      const pinned = !message.pinned_at;
                      pin.mutate(
                        { id: conversation.id, messageId: message.id, pinned },
                        {
                          onSuccess: () =>
                            toast.success(pinned ? t("menu.pinned") : t("menu.unpinned")),
                          onError: (error) =>
                            apiErrorOf(error).code === "CONFLICT"
                              ? toast.error(t("menu.pinLimit"))
                              : toast.apiError(error),
                        },
                      );
                    }}
                  >
                    {message.pinned_at ? t("menu.unpin") : t("menu.pin")}
                  </button>
                ) : null}
                {canDelete ? (
                  <button
                    type="button"
                    role="menuitem"
                    className="block w-full rounded-lg px-3 py-2 text-left text-[#9b3f31] hover:bg-slate-50"
                    onClick={() => {
                      setMenuOpen(false);
                      setConfirmDelete(true);
                    }}
                  >
                    {t("menu.delete")}
                  </button>
                ) : null}
              </div>
            ) : null}
          </div>
        ) : null}
      </div>
      {warning && !mine && !message.deleted ? (
        <div
          role="status"
          className="mt-1.5 flex max-w-[85%] flex-wrap items-center gap-2 border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-900 sm:max-w-[70%]"
        >
          <AlertTriangle className="size-4 shrink-0" aria-hidden />
          <span className="flex-1">{t("bankWarning.text")}</span>
          {canReport ? (
            <button
              type="button"
              onClick={() => setReporting(true)}
              className={`font-semibold underline ${focusRing}`}
            >
              {t("bankWarning.report")}
            </button>
          ) : null}
        </div>
      ) : null}
      <span className="mt-1 px-1 text-[11px] text-slate-400">
        {message.pending ? t("conversation.sending") : fmt.dateTime(message.created_at)}
        {mine && seen && !message.pending ? ` · ${t("conversation.seen")}` : ""}
      </span>
      {reporting ? (
        <ReportDialog
          conversationId={conversation.id}
          messageId={message.id}
          defaultReason={warning ? "SCAM" : "SPAM"}
          open={reporting}
          onOpenChange={setReporting}
        />
      ) : null}
      <ConfirmDialog
        open={confirmDelete}
        onOpenChange={setConfirmDelete}
        variant="delete"
        title={t("menu.deleteTitle")}
        description={t("menu.deleteText")}
        isLoading={remove.isPending}
        onConfirm={() =>
          remove.mutate(
            { id: conversation.id, messageId: message.id },
            {
              onSuccess: () => {
                toast.success(t("menu.deletedToast"));
                setConfirmDelete(false);
              },
              onError: (error) => toast.apiError(error),
            },
          )
        }
      />
    </div>
  );
}
