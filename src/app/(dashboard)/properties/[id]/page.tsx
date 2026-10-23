import { RentalPropertyDetail } from "./_components/RentalPropertyDetail";

export default async function PropertyDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <RentalPropertyDetail propertyId={id} />;
}
