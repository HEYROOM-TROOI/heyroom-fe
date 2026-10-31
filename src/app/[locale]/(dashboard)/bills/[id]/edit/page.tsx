import { redirect } from "@/i18n/navigation";
import { getLocale } from "next-intl/server";

export default async function BillEditRoute({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const locale = await getLocale();
  redirect({ href: `/bills/${id}`, locale });
}
