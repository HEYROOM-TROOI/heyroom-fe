export type PostDetailStatus = "draft" | "published" | "archived";

export interface PostDetail {
  id: string;
  title: string;
  content: string;
  status: PostDetailStatus;
  author: string;
  scope: string;
  publishedAt: string;
  tags: string[];
}
