"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { MessageSquareText, Plus, Sparkles } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useAuthStore } from "@/lib/stores/auth.store";
import { toast } from "@/lib/utils/toast";
import {
  apiErrorOf,
  messagingApi,
  messagingKeys,
  useQuickReplies,
  type QuickReply,
} from "@/lib/api/messaging";

/** Quick replies: owners keep their own (staff read them), admins keep the shared HeyRoom ones. */
export default function QuickRepliesPage() {
  const t = useTranslations("messaging.quickReplies");
  const qc = useQueryClient();
  const replies = useQuickReplies();
  const roles = useAuthStore((state) => state.user?.roles);
  // Admins keep the shared HeyRoom set; the suggested set is an owner's.
  const isOwner = !!roles?.includes("owner") && !roles.includes("admin");
  const [editing, setEditing] = useState<Partial<QuickReply> | null>(null);
  const [removing, setRemoving] = useState<QuickReply | null>(null);
  const done = (message: string) => {
    toast.success(message);
    void qc.invalidateQueries({ queryKey: messagingKeys.quickReplies });
  };
  const save = useMutation({
    mutationFn: (r: Partial<QuickReply>) =>
      r.id
        ? messagingApi.updateQuickReply(r.id, { title: r.title, body: r.body })
        : messagingApi.createQuickReply({ title: r.title ?? "", body: r.body ?? "" }),
    onSuccess: () => {
      setEditing(null);
      done(t("saved"));
    },
    onError: (error) =>
      apiErrorOf(error).code === "CONFLICT" ? toast.error(t("limit")) : toast.apiError(error),
  });
  const remove = useMutation({
    mutationFn: (id: string) => messagingApi.deleteQuickReply(id),
    onSuccess: () => {
      setRemoving(null);
      done(t("deleted"));
    },
    onError: (error) => toast.apiError(error),
  });
  const addStarters = useMutation({
    mutationFn: () => messagingApi.addQuickReplyStarters(),
    onSuccess: (res) => {
      const added = res.data?.added ?? 0;
      if (added) done(t("startersAdded", { count: added }));
      else toast.success(t("startersNone"));
    },
    onError: (error) =>
      apiErrorOf(error).code === "CONFLICT" ? toast.error(t("limit")) : toast.apiError(error),
  });
  const items = replies.data?.items ?? [];
  const canEdit = replies.data?.can_edit ?? false;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t("title")}
        description={t("description")}
        actions={
          canEdit ? (
            <div className="flex flex-wrap gap-2">
              {isOwner && items.length > 0 ? (
                <Button
                  variant="outline"
                  leftIcon={<Sparkles />}
                  loading={addStarters.isPending}
                  onClick={() => addStarters.mutate()}
                >
                  {t("startersMore")}
                </Button>
              ) : null}
              <Button leftIcon={<Plus />} onClick={() => setEditing({})}>
                {t("add")}
              </Button>
            </div>
          ) : undefined
        }
      />
      {!canEdit && !replies.isLoading ? (
        <p className="text-sm text-slate-500">{t("readOnly")}</p>
      ) : null}
      {replies.isLoading ? (
        <div className="h-40 animate-pulse rounded-2xl bg-slate-100" />
      ) : items.length === 0 ? (
        <div className="flex flex-col items-center rounded-2xl border border-dashed bg-white px-6 py-14 text-center">
          <MessageSquareText className="size-10 text-slate-300" aria-hidden />
          <p className="mt-3 font-semibold text-slate-800">{t("empty")}</p>
          {isOwner ? (
            <>
              <p className="mt-1 max-w-md text-sm text-slate-500">{t("startersHint")}</p>
              <Button
                className="mt-4"
                leftIcon={<Sparkles />}
                loading={addStarters.isPending}
                onClick={() => addStarters.mutate()}
              >
                {t("starters")}
              </Button>
            </>
          ) : null}
        </div>
      ) : (
        <ul className="grid gap-3 md:grid-cols-2">
          {items.map((r) => (
            <li
              key={r.id}
              className="flex flex-col gap-2 rounded-2xl border border-[#e8e2d8] bg-white p-4"
            >
              <p className="font-semibold text-slate-900">{r.title}</p>
              <p className="text-sm whitespace-pre-line text-slate-600">{r.body}</p>
              {canEdit ? (
                <div className="mt-auto flex gap-2">
                  <Button size="sm" variant="outline" onClick={() => setEditing(r)}>
                    {t("edit")}
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => setRemoving(r)}>
                    {t("delete")}
                  </Button>
                </div>
              ) : null}
            </li>
          ))}
        </ul>
      )}
      <Dialog open={!!editing} onOpenChange={(open) => !open && setEditing(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing?.id ? t("edit") : t("add")}</DialogTitle>
          </DialogHeader>
          <div className="flex flex-col gap-4">
            <Input
              label={t("formTitle")}
              maxLength={80}
              value={editing?.title ?? ""}
              onChange={(e) => setEditing({ ...editing, title: e.target.value })}
            />
            <label className="flex flex-col gap-1.5 text-sm font-medium text-slate-700">
              {t("formBody")}
              <Textarea
                rows={5}
                maxLength={2000}
                value={editing?.body ?? ""}
                onChange={(e) => setEditing({ ...editing, body: e.target.value })}
              />
            </label>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditing(null)}>
              {t("cancel")}
            </Button>
            <Button
              loading={save.isPending}
              disabled={!editing?.title?.trim() || !editing?.body?.trim()}
              onClick={() => editing && save.mutate(editing)}
            >
              {t("save")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <ConfirmDialog
        open={!!removing}
        onOpenChange={(open) => !open && setRemoving(null)}
        variant="delete"
        title={t("delete")}
        description={removing?.title}
        isLoading={remove.isPending}
        onConfirm={() => removing && remove.mutate(removing.id)}
      />
    </div>
  );
}
