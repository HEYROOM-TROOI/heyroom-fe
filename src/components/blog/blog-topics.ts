import { Newspaper, Sparkles, Wrench } from "lucide-react";

export const BLOG_TOPICS = [
  { key: "", icon: Newspaper },
  { key: "NEWS", icon: Newspaper },
  { key: "RENTAL_SKILL", icon: Wrench },
  { key: "EXPERIENCE", icon: Sparkles },
] as const;

export type BlogTopic = (typeof BLOG_TOPICS)[number]["key"];

export function topicHref(topic: BlogTopic, page = 1): string {
  const params = new URLSearchParams();
  if (topic) params.set("category", topic);
  if (page > 1) params.set("page", String(page));
  const query = params.toString();
  return query ? `/blog?${query}` : "/blog";
}
