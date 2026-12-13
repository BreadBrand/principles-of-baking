import { type PostCategory } from "../types/post";

export const POST_CATEGORIES: PostCategory[] = ["bread", "tech"];

export function parseCategoryFilter(value: string | null): PostCategory | null {
  return POST_CATEGORIES.find((category) => category === value) ?? null;
}

export function filterPostsByCategory<T extends { category: PostCategory }>(
  posts: T[],
  category: PostCategory | null,
): T[] {
  return category === null ? posts : posts.filter((post) => post.category === category);
}
