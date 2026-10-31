"use client";

import { use } from "react";
import { PostEditForm } from "./_components/PostEditForm";

export default function PostEditPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  return <PostEditForm id={id} />;
}
