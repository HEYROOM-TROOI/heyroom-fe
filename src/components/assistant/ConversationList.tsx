"use client";

import { Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import type { AiConversation } from "@/api/models/aiConversation";
import type { AppLocale } from "@/i18n/routing";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { formatDate } from "@/lib/i18n/format";

interface Props {
  conversations: AiConversation[];
  activeId: string | null;
  deleting: boolean;
  onSelect: (id: string) => void;
  onNew: () => void;
  onDelete: (id: string) => void;
}

export function ConversationList({
  conversations,
  activeId,
  deleting,
  onSelect,
  onNew,
  onDelete,
}: Props) {
  const t = useTranslations("assistant");
  const locale = useLocale() as AppLocale;
  const [confirmId, setConfirmId] = useState<string | null>(null);

  const label = (conversation: AiConversation) =>
    conversation.title?.trim() ||
    t("untitled", { date: formatDate(conversation.created_at, locale) });

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-[#e8e2d8] px-4 py-3">
        <h2 className="text-sm font-semibold text-slate-900">{t("conversations")}</h2>
        <button
          type="button"
          onClick={onNew}
          className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-[#e8e2d8] px-3 text-xs font-semibold text-slate-700 transition hover:border-[#123b70] hover:text-[#123b70] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70]"
        >
          <Plus className="size-3.5" aria-hidden="true" /> {t("newConversation")}
        </button>
      </div>
      {conversations.length === 0 ? (
        <p className="px-4 py-6 text-sm text-slate-500">{t("emptyConversations")}</p>
      ) : (
        <ul className="flex-1 overflow-y-auto">
          {conversations.map((conversation) => (
            <li
              key={conversation.id}
              className="group flex items-stretch border-b border-[#f2ede4]"
            >
              <button
                type="button"
                onClick={() => onSelect(conversation.id)}
                aria-current={conversation.id === activeId ? "true" : undefined}
                className={`min-h-12 flex-1 truncate px-4 py-3 text-left text-sm transition focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#123b70] ${
                  conversation.id === activeId
                    ? "bg-[#edf3fb] font-semibold text-[#123b70]"
                    : "text-slate-700 hover:bg-[#f5f1e9]"
                }`}
              >
                {label(conversation)}
              </button>
              <button
                type="button"
                onClick={() => setConfirmId(conversation.id)}
                aria-label={t("deleteConversation")}
                className="inline-flex w-11 items-center justify-center text-slate-400 transition hover:text-[#9b3f31] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#9b3f31]"
              >
                <Trash2 className="size-4" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}
      <ConfirmDialog
        open={confirmId !== null}
        onOpenChange={(open) => {
          if (!open) setConfirmId(null);
        }}
        variant="delete"
        description={t("deleteDescription")}
        isLoading={deleting}
        onConfirm={() => {
          if (confirmId) onDelete(confirmId);
          setConfirmId(null);
        }}
      />
    </div>
  );
}
