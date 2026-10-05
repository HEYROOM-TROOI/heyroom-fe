"use client";

import { useState, useMemo } from "react";
import { useQuery, useQueryClient, keepPreviousData } from "@tanstack/react-query";
import { Search, UserPlus, Loader2 } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Dialog, DialogContent, DialogFooter } from "@/components/ui/dialog";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Pagination } from "@/components/ui/pagination";
import { useDebounce } from "@/lib/hooks";
import { toast } from "@/lib/utils/toast";
import { mainInstance } from "@/api/mutator/custom-instance";
import { useCreateUserRole, useDeleteUserRole } from "@/api/endpoints/user-roles";
import { useGetRoles } from "@/api/endpoints/roles";
import { useGetUsers } from "@/api/endpoints/users";
import type { Role } from "@/api/models/role";
import type { User } from "@/api/models/user";
import type { UserRoleListResponse } from "@/api/models/userRoleListResponse";
import { AccountsTable } from "./_components/AccountsTable";
import type { UserRoleRow, SelectOption } from "./_types";

const PAGE_SIZE = 20;

type UserRoleRowRaw = {
  id: string;
  user_id: string;
  role_id: string;
  assigned_at: string | null;
  created_at: string | null;
  user?: {
    id: string;
    email?: string;
    first_name?: string;
    last_name?: string;
    status?: string;
    created_at?: string;
  };
  role?: { id: string; name: string };
};

export default function AccountsPage() {
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [page, setPage] = useState(1);
  const [assignOpen, setAssignOpen] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState("");
  const [selectedRoleId, setSelectedRoleId] = useState("");
  const [roleToRevoke, setRoleToRevoke] = useState<{
    id: string;
    userName: string;
    roleName: string;
  } | null>(null);
  const debouncedSearch = useDebounce(search);

  const queryClient = useQueryClient();
  const { data: rolesData } = useGetRoles({
    page: 1,
    pageSize: 100,
    filters: "deleted_at==null",
  });

  const internalRoleIds =
    (rolesData?.data?.rows as Role[] | undefined)
      ?.filter((role) => ["admin", "staff"].includes(role.name))
      .map((role) => role.id) ?? [];
  const roleIdsForQuery =
    roleFilter && internalRoleIds.includes(roleFilter) ? [roleFilter] : internalRoleIds;
  const filters = [
    "deleted_at==null",
    ...(roleIdsForQuery.length ? [`role_id==${roleIdsForQuery.join("|")}`] : []),
    ...(debouncedSearch.trim()
      ? [`user.email|user.first_name|user.last_name|user.phone@=${debouncedSearch.trim()}`]
      : []),
  ].join(",");

  // Filter and paginate only internal assignments on the server, so totals/pages match the table.
  const { data: userRolesData, isLoading } = useQuery({
    queryKey: ["user-roles", "internal-accounts", page, PAGE_SIZE, filters],
    queryFn: ({ signal }) =>
      mainInstance<UserRoleListResponse>({
        url: "/api/v1/user-roles",
        method: "GET",
        params: { page, pageSize: PAGE_SIZE, filters },
        signal,
      }),
    enabled: roleIdsForQuery.length > 0,
    placeholderData: keepPreviousData,
  });

  const { data: usersData } = useGetUsers({
    page: 1,
    pageSize: 100,
    filters: "deleted_at==null",
  });

  const assignMutation = useCreateUserRole({
    mutation: {
      onSuccess: () => {
        toast.success("Gán quyền thành công");
        queryClient.invalidateQueries({ queryKey: ["user-roles"] });
        setAssignOpen(false);
        setSelectedUserId("");
        setSelectedRoleId("");
      },
      onError: (error: unknown) => {
        const payload = error as {
          data?: { errors?: Array<{ messages?: { vi?: string } }> };
        };
        const msg = payload?.data?.errors?.[0]?.messages?.vi;
        toast.error(msg || "Gán quyền thất bại");
      },
    },
  });

  const deleteMutation = useDeleteUserRole({
    mutation: {
      onSuccess: () => {
        toast.success("Đã thu hồi quyền");
        queryClient.invalidateQueries({ queryKey: ["user-roles"] });
      },
      onError: (error: unknown) => {
        const payload = error as {
          data?: { errors?: Array<{ messages?: { vi?: string } }> };
        };
        const msg = payload?.data?.errors?.[0]?.messages?.vi;
        toast.error(msg || "Thu hồi quyền thất bại");
      },
    },
  });

  const roles = useMemo(
    () => (rolesData?.data?.rows as Role[] | undefined) ?? [],
    [rolesData],
  );
  const users = useMemo(
    () => (usersData?.data?.rows as User[] | undefined) ?? [],
    [usersData],
  );
  const rawRows = useMemo(
    () => (userRolesData?.data?.rows as unknown as UserRoleRowRaw[] | undefined) ?? [],
    [userRolesData],
  );

  const rows: UserRoleRow[] = useMemo(() => {
    return rawRows
      .map((ur) => {
        const user = ur.user;
        const role = ur.role;
        return {
          id: ur.id,
          user_id: ur.user_id,
          role_id: ur.role_id,
          userName:
            [user?.first_name, user?.last_name].filter(Boolean).join(" ") ||
            user?.email ||
            ur.user_id,
          userEmail: user?.email || "-",
          roleName: role?.name || ur.role_id,
          status: user?.status || "unknown",
          assigned_at: ur.assigned_at,
          created_at: ur.created_at || user?.created_at || null,
        };
      })
      .filter((row) => ["admin", "staff"].includes(row.roleName));
  }, [rawRows]);

  const total = userRolesData?.data?.count || 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);

  const roleOptions: SelectOption[] = useMemo(
    () => [
      { value: "", label: "Tất cả role" },
      ...roles
        .filter((r) => ["admin", "staff"].includes(r.name))
        .map((r) => ({ value: r.id, label: r.name })),
    ],
    [roles],
  );

  const userOptions: SelectOption[] = useMemo(
    () =>
      users.map((u) => ({
        value: u.id,
        label: [u.first_name, u.last_name].filter(Boolean).join(" ") || u.username || u.email,
      })),
    [users],
  );

  const handleAssign = () => {
    if (!selectedUserId || !selectedRoleId) {
      toast.warning("Vui lòng chọn người dùng và quyền");
      return;
    }
    assignMutation.mutate({
      data: { user_id: selectedUserId, role_id: selectedRoleId },
    });
  };

  const handleDelete = (id: string) => {
    deleteMutation.mutate({ id });
  };

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Tài khoản nội bộ"
        description="Quản lý tài khoản quản trị và nhân viên HeyRoom. Chủ trọ được quản lý riêng trong danh bạ Chủ trọ; người thuê nằm trong Cư dân."
        actions={
          <div className="flex gap-2">
            <Button
              variant="outline"
              leftIcon={<UserPlus className="h-4 w-4" />}
              onClick={() => setAssignOpen(true)}
            >
              Gán quyền
            </Button>
            {/* <Link href="/accounts/create">
              <Button leftIcon={<Plus className="h-4 w-4" />}>Thêm tài khoản</Button>
            </Link> */}
          </div>
        }
      />

      <div className="flex flex-wrap gap-3">
        <Input
          placeholder="Tìm tên, email..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          leftElement={<Search className="h-4 w-4" />}
          className="w-64"
        />
        <Select
          options={roleOptions}
          value={roleFilter}
          onChange={(e) => {
            setRoleFilter(e.target.value);
            setPage(1);
          }}
          className="w-40"
        />
      </div>

      <div className="rounded-lg border border-gray-200 bg-white">
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-6 w-6 animate-spin text-gray-400" />
          </div>
        ) : (
          <>
            <AccountsTable
              rows={rows}
              onDelete={(id) => {
                const row = rows.find((item) => item.id === id);
                if (row)
                  setRoleToRevoke({ id, userName: row.userName, roleName: row.roleName });
              }}
            />
            <Pagination
              meta={{ page: currentPage, pageSize: PAGE_SIZE, total, totalPages }}
              onPageChange={setPage}
              className="border-t border-gray-100"
            />
          </>
        )}
      </div>

      <Dialog open={assignOpen} onOpenChange={setAssignOpen}>
        <DialogContent title="Gán quyền cho người dùng">
          <div className="flex flex-col gap-4">
            <Select
              label="Người dùng *"
              options={userOptions}
              value={selectedUserId}
              onChange={(e) => setSelectedUserId(e.target.value)}
            />
            <Select
              label="Quyền *"
              options={roles
                .filter((r) => ["admin", "staff"].includes(r.name))
                .map((r) => ({ value: r.id, label: r.name }))}
              value={selectedRoleId}
              onChange={(e) => setSelectedRoleId(e.target.value)}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAssignOpen(false)}>
              Hủy
            </Button>
            <Button
              onClick={handleAssign}
              disabled={assignMutation.isPending}
              leftIcon={
                assignMutation.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : undefined
              }
            >
              {assignMutation.isPending ? "Đang gán..." : "Gán quyền"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <ConfirmDialog
        open={roleToRevoke !== null}
        onOpenChange={(open) => {
          if (!open) setRoleToRevoke(null);
        }}
        title="Thu hồi quyền nội bộ?"
        description={
          roleToRevoke
            ? `Tài khoản ${roleToRevoke.userName} sẽ mất quyền ${roleToRevoke.roleName}. Việc này không xóa tài khoản cá nhân.`
            : undefined
        }
        confirmLabel="Thu hồi quyền"
        variant="warning"
        isLoading={deleteMutation.isPending}
        onConfirm={() => {
          if (roleToRevoke) {
            handleDelete(roleToRevoke.id);
            setRoleToRevoke(null);
          }
        }}
      />
    </div>
  );
}
