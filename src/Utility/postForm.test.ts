import { type Post } from '../types/post';
import {
  canPublish,
  canSaveDraft,
  emptyFormValues,
  parseTags,
  sameValues,
  toPostInput,
  valuesFromPost,
  type PostFormValues,
} from './postForm';

const filled: PostFormValues = {
  title: '  Learning Go ',
  summary: ' Notes. ',
  category: 'tech',
  tagsText: 'go, backend ,, Go',
  body: 'Hello **world**',
};

describe('parseTags', () => {
  it('splits on commas, trims and drops empty entries', () => {
    expect(parseTags(' go, backend ,, ')).toEqual(['go', 'backend']);
  });

  it('returns an empty list for blank text', () => {
    expect(parseTags('')).toEqual([]);
    expect(parseTags(' , ')).toEqual([]);
  });
});

describe('toPostInput', () => {
  it('trims the text fields and parses the tags', () => {
    expect(toPostInput(filled, 'published')).toEqual({
      title: 'Learning Go',
      summary: 'Notes.',
      body: 'Hello **world**',
      tags: ['go', 'backend', 'Go'],
      category: 'tech',
      status: 'published',
    });
  });

  it('returns null while no category is chosen', () => {
    expect(toPostInput({ ...filled, category: '' }, 'draft')).toBeNull();
  });
});

describe('canSaveDraft and canPublish', () => {
  it('needs a title and a category to save a draft', () => {
    expect(canSaveDraft(emptyFormValues)).toBe(false);
    expect(canSaveDraft({ ...emptyFormValues, title: 'Hi' })).toBe(false);
    expect(canSaveDraft({ ...emptyFormValues, category: 'bread' })).toBe(false);
    expect(canSaveDraft({ ...emptyFormValues, title: 'Hi', category: 'bread' })).toBe(true);
  });

  it('also needs a summary and a body to publish', () => {
    const draftOnly = { ...emptyFormValues, title: 'Hi', category: 'bread' as const };
    expect(canPublish(draftOnly)).toBe(false);
    expect(canPublish({ ...draftOnly, summary: 's' })).toBe(false);
    expect(canPublish({ ...draftOnly, summary: 's', body: '  ' })).toBe(false);
    expect(canPublish({ ...draftOnly, summary: 's', body: 'b' })).toBe(true);
  });
});

describe('valuesFromPost', () => {
  it('maps a post into form values with the tags joined', () => {
    const post = {
      title: 'T',
      summary: 'S',
      category: 'bread',
      tags: ['a', 'b'],
      body: 'B',
    } as unknown as Post;

    expect(valuesFromPost(post)).toEqual({ title: 'T', summary: 'S', category: 'bread', tagsText: 'a, b', body: 'B' });
  });

  it('uses an empty category for a legacy post without one', () => {
    const post = { title: 'T', summary: 'S', category: undefined, tags: [], body: 'B' } as unknown as Post;

    expect(valuesFromPost(post).category).toBe('');
  });
});

describe('sameValues', () => {
  it('compares every field', () => {
    expect(sameValues(filled, { ...filled })).toBe(true);
    expect(sameValues(filled, { ...filled, body: 'x' })).toBe(false);
    expect(sameValues(filled, { ...filled, category: 'bread' })).toBe(false);
  });
});
