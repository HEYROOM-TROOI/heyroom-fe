import { redirect } from "next/navigation";

/** Requests now live in the rental process view ("Hoạt động thuê"). */
export default async function AccountRequestsRedirect({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  redirect(`/${locale}/account/rentals`);
}
