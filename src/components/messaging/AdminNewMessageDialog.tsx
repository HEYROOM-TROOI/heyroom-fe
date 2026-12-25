"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { X } from "lucide-react";
import { useGetUsers } from "@/api/endpoints/users";
import type { User } from "@/api/models/user";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useDebounce } from "@/lib/hooks/use-debounce";
import { toast } from "@/lib/utils/toast";
import { useStartSupport, type SupportCategory } from "@/lib/api/messaging";

/** What an admin reaches out about (MESSAGE_REPORT only comes from the "Báo cáo" button). */
const CATEGORIES: SupportCategory[] = [
  "LISTING_REPORT",
  "IOT_DEVICE",
  "BILLING",
  "ACCOUNT",
  "BUG",
  "OTHER",
];

type Target = Pick<User, "id" | "email" | "first_name" | "last_name">;

const nameOf = (user: Target) =>
  [user.last_name, user.first_name].filter(Boolean).join(" ").trim() || user.email;

/**
 * Admin opens a HeyRoom support conversation with any user (MESSAGING rule 1: admins may message anyone first).
 * The BE takes `target_user_id` on the support start route; the user sees it under "Hỗ trợ HeyRoom".
 */
export function AdminNewMessageDialog({
  open,
  onOpenChange,
  onOpened,
  initialTarget = null,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onOpened: (conversationId: string) => void;
  /** Recipient already known (owner directory); the admin can still change it. */
  initialTarget?: Target | null;
}) {
  const t = useTranslations("messaging");
  const start = useStartSupport();
  const [search, setSearch] = useState("");
  const [target, setTarget] = useState<Target | null>(initialTarget);
  const [category, setCategory] = useState<SupportCategory>("OTHER");
  const [body, setBody] = useState("");
  // The filter grammar uses "," and "|" as separators: keep them out of the typed text.
  const term = useDebounce(search)
    .replace(/[,|;()]/g, " ")
    .trim();
  const users = useGetUsers(
    {
      page: 1,
      pageSize: 8,
      filters: `deleted_at==null,email|first_name|last_name|phone@=${term}`,
    },
    { query: { enabled: open && !target && term.length >= 2 } },
  );
  const results = (users.data?.data?.rows as User[] | undefined) ?? [];

  const reset = () => {
    setSearch("");
    setTarget(initialTarget);
    setCategory("OTHER");
    setBody("");
  };
  const close = (next: boolean) => {
    if (!next) reset();
    onOpenChange(next);
  };
  const submit = () =>
    target &&
    start.mutate(
      { category, body: body.trim(), target_user_id: target.id },
      {
        onSuccess: (res) => {
          close(false);
          if (res.data?.conversation_id) onOpened(res.data.conversation_id);
        },
        onError: (error) => toast.apiError(error, t("newMessage.failed")),
      },
    );

  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("newMessage.title")}</DialogTitle>
        </DialogHeader>
        <div className="flex flex-col gap-4">
          {target ? (
            <div className="flex flex-col gap-1.5">
              <span className="text-sm font-medium text-slate-700">{t("newMessage.to")}</span>
              <div className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 px-3 py-2">
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold text-slate-900">
                    {nameOf(target)}
                  </span>
                  <span className="block truncate text-xs text-slate-500">{target.email}</span>
                </span>
                <button
                  type="button"
                  onClick={() => setTarget(null)}
                  aria-label={t("newMessage.change")}
                  className="rounded p-1 text-slate-500 hover:bg-slate-100"
                >
                  <X className="size-4" aria-hidden />
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              <Input
                label={t("newMessage.to")}
                placeholder={t("newMessage.searchPlaceholder")}
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                autoFocus
              />
              {term.length >= 2 ? (
                users.isLoading ? (
                  <p className="text-xs text-slate-500">{t("newMessage.searching")}</p>
                ) : results.length ? (
                  <ul className="max-h-56 overflow-y-auto rounded-lg border border-slate-200">
                    {results.map((user) => (
                      <li key={user.id}>
                        <button
                          type="button"
                          onClick={() => setTarget(user)}
                          className="flex w-full flex-col px-3 py-2 text-left hover:bg-slate-50"
                        >
                          <span className="truncate text-sm font-medium text-slate-900">
                            {nameOf(user)}
                          </span>
                          <span className="truncate text-xs text-slate-500">
                            {user.email}
                            {user.phone ? ` · ${user.phone}` : ""}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-slate-500">{t("newMessage.noResults")}</p>
                )
              ) : null}
            </div>
          )}
          <Select
            label={t("entry.supportCategory")}
            value={category}
            options={CATEGORIES.map((value) => ({ value, label: t(`categories.${value}`) }))}
            onValueChange={(value) => setCategory(value as SupportCategory)}
          />
          <label className="flex flex-col gap-1.5 text-sm font-medium text-slate-700">
            {t("newMessage.body")}
            <Textarea
              value={body}
              maxLength={2000}
              rows={4}
              onChange={(event) => setBody(event.target.value)}
            />
          </label>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => close(false)}>
            {t("report.cancel")}
          </Button>
          <Button
            loading={start.isPending}
            disabled={!target || !body.trim()}
            onClick={submit}
          >
            {t("entry.supportSend")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
