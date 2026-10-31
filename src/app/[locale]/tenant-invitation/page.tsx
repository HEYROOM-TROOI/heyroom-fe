import { TenantInvitationForm } from "./TenantInvitationForm";

export default async function TenantInvitationPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token = "" } = await searchParams;
  return <TenantInvitationForm token={token} />;
}
