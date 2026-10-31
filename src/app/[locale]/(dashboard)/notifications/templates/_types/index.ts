export type TemplateCategory = "billing" | "incident" | "general";

export interface NotificationTemplate {
  id: string;
  name: string;
  title: string;
  body: string;
  category: TemplateCategory;
  usedCount: number;
}
