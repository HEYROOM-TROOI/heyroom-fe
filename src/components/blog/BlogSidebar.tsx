import { getTranslations } from "next-intl/server";
import { BlogOwnerCta } from "./BlogOwnerCta";
import { BlogRooms } from "./BlogRooms";

/** Stays in view next to the longer article list. Topics live in the page header only. */
export async function BlogSidebar() {
  const t = await getTranslations("public.blog");
  return (
    <aside
      aria-label={t("sidebarAria")}
      className="flex flex-col gap-5 lg:sticky lg:top-6 lg:self-start"
    >
      <BlogRooms />
      <BlogOwnerCta />
    </aside>
  );
}
