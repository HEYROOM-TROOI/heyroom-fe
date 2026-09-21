"use client";

import { use } from "react";
import { RoomEditForm } from "./_components/RoomEditForm";

export default function RoomEditPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  return <RoomEditForm roomId={id} />;
}
