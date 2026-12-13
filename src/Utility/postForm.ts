import { type Post, type PostCategory, type PostInput, type PostStatus } from '../types/post';

export type PostFormValues = {
  title: string;
  summary: string;
  category: PostCategory | '';
  tagsText: string;
  body: string;
};

export const emptyFormValues: PostFormValues = {
  title: '',
  summary: '',
  category: '',
  tagsText: '',
  body: '',
};

export const parseTags = (text: string): string[] =>
  text
    .split(',')
    .map((tag) => tag.trim())
    .filter((tag) => tag !== '');

export const valuesFromPost = (post: Post): PostFormValues => ({
  title: post.title,
  summary: post.summary,
  category: post.category ?? '',
  tagsText: post.tags.join(', '),
  body: post.body,
});

export const toPostInput = (values: PostFormValues, status: PostStatus): PostInput | null => {
  if (values.category === '') return null;
  return {
    title: values.title.trim(),
    summary: values.summary.trim(),
    body: values.body,
    tags: parseTags(values.tagsText),
    category: values.category,
    status,
  };
};

export const canSaveDraft = (values: PostFormValues): boolean =>
  values.title.trim() !== '' && values.category !== '';

export const canPublish = (values: PostFormValues): boolean =>
  canSaveDraft(values) && values.summary.trim() !== '' && values.body.trim() !== '';

export const sameValues = (a: PostFormValues, b: PostFormValues): boolean =>
  a.title === b.title &&
  a.summary === b.summary &&
  a.category === b.category &&
  a.tagsText === b.tagsText &&
  a.body === b.body;
