export type PostStatus = "draft" | "published";
export type PostCategory = "bread" | "tech";

export interface PostSummary {
  id: string;
  slug: string;
  title: string;
  summary: string;
  category: PostCategory;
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

export interface PostInput {
  title: string;
  summary: string;
  body: string;
  tags: string[];
  category: PostCategory;
  status: PostStatus;
}
