import { notFound } from "next/navigation";

/**
 * Catch-all inside [locale]: any unknown path under a valid locale renders
 * the localized 404 view instead of falling out of the [locale] layout.
 */
export default function CatchAllPage() {
  notFound();
}
