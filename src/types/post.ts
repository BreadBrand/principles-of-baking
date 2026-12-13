export type PostStatus = "draft" | "published";

export interface PostSummary {
  id: string;
  slug: string;
  title: string;
  summary: string;
  tags: string[];
  status: PostStatus;
  publishedAt: string | null;
  updatedAt: string;
}

export interface Post extends PostSummary {
  body: string;
  createdAt: string;
  userId: string;
}
