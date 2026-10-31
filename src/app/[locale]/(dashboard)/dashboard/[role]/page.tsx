import { notFound } from "next/navigation";
import { USER_ROLES, type UserRole } from "@/lib/types/user";
import { RoleDashboardGate } from "../_components/RoleDashboardGate";

export function generateStaticParams() {
  return USER_ROLES.map((role) => ({ role }));
}

export default async function RoleDashboardPage({
  params,
}: {
  params: Promise<{ role: string }>;
}) {
  const { role } = await params;
  if (!USER_ROLES.includes(role as UserRole)) notFound();

  return <RoleDashboardGate role={role as UserRole} />;
}
