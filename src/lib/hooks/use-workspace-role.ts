import { usePathname } from "next/navigation";
import { workspaceFromPath } from "@/lib/auth/workspace-routes";
import { useAuthStore } from "@/lib/stores/auth.store";

/** The workspace being looked at (`/owner/…`), else the user's main role. */
export function useWorkspaceRole() {
  const pathname = usePathname();
  const user = useAuthStore((state) => state.user);
  return workspaceFromPath(pathname) ?? user?.primaryRole ?? user?.role ?? "tenant";
}
