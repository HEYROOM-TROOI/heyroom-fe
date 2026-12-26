"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { Pencil, Plus, Search, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Dialog, DialogContent, DialogFooter } from "@/components/ui/dialog";
import { FormattedNumberInput } from "@/components/ui/formatted-number-input";
import { Input } from "@/components/ui/input";
import { SearchableSelect } from "@/components/ui/searchable-select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { getUsers } from "@/api/endpoints/users";
import {
  deleteAiQuotaOverride,
  getAiQuotaOverrides,
  upsertAiQuotaOverride,
  type AiQuotaOverride,
} from "@/lib/api/ai-quotas";
import { useDebounce } from "@/lib/hooks";
import { useFormat } from "@/lib/i18n/use-format";
import { toast } from "@/lib/utils/toast";

const PAGE_SIZE = 50;
const MESSAGE_MAX = 1000;

interface Editing {
  user_id: string;
  name: string | null;
  /** Empty until the admin types a limit — a new exception never defaults to 0 (blocked). */
  daily_limit: number | undefined;
  note: string;
  isNew: boolean;
}

const displayName = (row: { full_name: string | null; email: string }) =>
  row.full_name || row.email;

/** Per-user exceptions to the role limits; 0 blocks the assistant for that person. */
export function OverridesCard() {
  const t = useTranslations("assistant.admin");
  const fmt = useFormat();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search);
  const [editing, setEditing] = useState<Editing | null>(null);
  const [removing, setRemoving] = useState<AiQuotaOverride | null>(null);
  const [userSearch, setUserSearch] = useState("");

  const overrides = useQuery({
    queryKey: ["ai-quota-overrides", debouncedSearch],
    queryFn: () =>
      getAiQuotaOverrides({ search: debouncedSearch, page: 1, pageSize: PAGE_SIZE }),
    placeholderData: keepPreviousData,
  });
  const rows = overrides.data?.data?.items ?? [];

  const users = useQuery({
    queryKey: ["ai-quota-user-search", userSearch],
    queryFn: ({ signal }) =>
      getUsers(
        {
          page: 1,
          pageSize: 20,
          filters: [
            "deleted_at==null",
            ...(userSearch.trim() ? [`email|first_name|last_name@=${userSearch.trim()}`] : []),
          ].join(","),
        },
        signal,
      ),
    enabled: editing?.isNew === true,
  });
  const userOptions = (users.data?.data?.rows ?? []).map((user) => {
    const name = [user.last_name, user.first_name].filter(Boolean).join(" ");
    return {
      value: user.id,
      label: name || user.email,
      description: name ? user.email : undefined,
    };
  });

  const refresh = () => queryClient.invalidateQueries({ queryKey: ["ai-quota-overrides"] });
  const save = useMutation({
    mutationFn: (next: Editing) =>
      upsertAiQuotaOverride(next.user_id, {
        daily_limit: next.daily_limit ?? 0,
        note: next.note.trim() || null,
      }),
    onSuccess: async () => {
      toast.success(t("overrideSaved"));
      setEditing(null);
      await refresh();
    },
    onError: (error) => toast.apiError(error, t("overrideError")),
  });
  const remove = useMutation({
    mutationFn: (userId: string) => deleteAiQuotaOverride(userId),
    onSuccess: async () => {
      toast.success(t("overrideRemoved"));
      setRemoving(null);
      await refresh();
    },
    onError: (error) => toast.apiError(error, t("overrideError")),
  });

  return (
    <section className="rounded-2xl border bg-white">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b px-5 py-4">
        <div>
          <h2 className="text-lg font-semibold">{t("overridesTitle")}</h2>
          <p className="text-xs text-slate-500">{t("overridesHint")}</p>
        </div>
        <div data-filters="" className="flex flex-wrap gap-2">
          <Input
            aria-label={t("searchPlaceholder")}
            placeholder={t("searchPlaceholder")}
            leftElement={<Search className="size-4" />}
            className="w-64"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <Button
            size="sm"
            leftIcon={<Plus className="size-4" />}
            onClick={() => {
              setUserSearch("");
              setEditing({
                user_id: "",
                name: null,
                daily_limit: undefined,
                note: "",
                isNew: true,
              });
            }}
          >
            {t("addOverride")}
          </Button>
        </div>
      </div>
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t("colUser")}</TableHead>
              <TableHead>{t("colLimit")}</TableHead>
              <TableHead>{t("colUsedToday")}</TableHead>
              <TableHead>{t("colNote")}</TableHead>
              <TableHead>{t("colUpdatedBy")}</TableHead>
              <TableHead />
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="py-8 text-center text-sm text-slate-500">
                  {t("emptyOverrides")}
                </TableCell>
              </TableRow>
            )}
            {rows.map((row) => (
              <TableRow key={row.user_id}>
                <TableCell>
                  <p className="text-sm font-medium">{displayName(row)}</p>
                  <p className="text-xs text-slate-500">
                    {row.email}
                    {row.roles.length
                      ? ` · ${row.roles.map((role) => (t.has(`role.${role}`) ? t(`role.${role}`) : role)).join(", ")}`
                      : ""}
                  </p>
                </TableCell>
                <TableCell>
                  {row.daily_limit === 0 ? (
                    <Badge variant="danger">{t("locked")}</Badge>
                  ) : (
                    <span className="text-sm font-medium">{fmt.number(row.daily_limit)}</span>
                  )}
                </TableCell>
                <TableCell className="text-sm">{fmt.number(row.used_today)}</TableCell>
                <TableCell className="max-w-56 truncate text-sm text-slate-600">
                  {row.note || "—"}
                </TableCell>
                <TableCell>
                  <p className="text-xs">{row.updated_by_email ?? "—"}</p>
                  <p className="text-xs text-slate-500">{fmt.dateTime(row.updated_at)}</p>
                </TableCell>
                <TableCell className="text-right whitespace-nowrap">
                  <Button
                    size="sm"
                    variant="ghost"
                    leftIcon={<Pencil />}
                    onClick={() =>
                      setEditing({
                        user_id: row.user_id,
                        name: displayName(row),
                        daily_limit: row.daily_limit,
                        note: row.note ?? "",
                        isNew: false,
                      })
                    }
                  >
                    {t("edit")}
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    leftIcon={<Trash2 />}
                    onClick={() => setRemoving(row)}
                  >
                    {t("remove")}
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <Dialog open={editing !== null} onOpenChange={(open) => !open && setEditing(null)}>
        <DialogContent
          className="max-w-lg"
          title={
            editing?.isNew
              ? t("overrideTitleNew")
              : t("overrideTitleEdit", { name: editing?.name ?? "" })
          }
        >
          {editing && (
            <div className="space-y-4">
              {editing.isNew && (
                <SearchableSelect
                  label={t("pickUser")}
                  required
                  options={userOptions}
                  value={editing.user_id}
                  onValueChange={(userId) =>
                    setEditing({
                      ...editing,
                      user_id: userId,
                      name:
                        userOptions.find((option) => option.value === userId)?.label ?? null,
                    })
                  }
                  onSearchChange={setUserSearch}
                  isLoading={users.isFetching}
                  placeholder={t("pickUserPlaceholder")}
                  searchPlaceholder={t("searchPlaceholder")}
                />
              )}
              <FormattedNumberInput
                label={t("dailyLimit")}
                required
                value={editing.daily_limit}
                min={0}
                max={MESSAGE_MAX}
                onValueChange={(limit) =>
                  setEditing({
                    ...editing,
                    daily_limit:
                      limit === undefined ? undefined : Math.min(limit, MESSAGE_MAX),
                  })
                }
              />
              <Textarea
                label={t("note")}
                value={editing.note}
                maxLength={200}
                rows={2}
                onChange={(event) => setEditing({ ...editing, note: event.target.value })}
              />
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditing(null)}>
              {t("cancel")}
            </Button>
            <Button
              disabled={
                !editing?.user_id || editing.daily_limit === undefined || save.isPending
              }
              loading={save.isPending}
              onClick={() => editing && save.mutate(editing)}
            >
              {t("saveOverride")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={removing !== null}
        onOpenChange={(open) => !open && setRemoving(null)}
        variant="delete"
        title={t("removeTitle")}
        description={t("removeBody", { name: removing ? displayName(removing) : "" })}
        confirmLabel={t("remove")}
        isLoading={remove.isPending}
        onConfirm={() => removing && remove.mutate(removing.user_id)}
      />
    </section>
  );
}
