export type PostStatus = "draft" | "published" | "archived";

export interface Post {
  id: string;
  title: string;
  content: string;
  status: PostStatus;
  authorId: string;
  authorName: string;
  thumbnail?: string;
  images?: string[];
  buildingIds?: string[];
  tags?: string[];
  publishedAt?: string;
  createdAt: string;
  updatedAt: string;
}
