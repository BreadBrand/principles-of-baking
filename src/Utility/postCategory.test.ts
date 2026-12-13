import { filterPostsByCategory, parseCategoryFilter, POST_CATEGORIES } from './postCategory';

const posts = [
  { id: 'a', category: 'bread' as const },
  { id: 'b', category: 'tech' as const },
  { id: 'c', category: 'bread' as const },
];

describe('parseCategoryFilter', () => {
  it('accepts each known category', () => {
    expect(parseCategoryFilter('bread')).toBe('bread');
    expect(parseCategoryFilter('tech')).toBe('tech');
  });

  it('treats a missing, empty, unknown or wrong-case value as no filter', () => {
    expect(parseCategoryFilter(null)).toBeNull();
    expect(parseCategoryFilter('')).toBeNull();
    expect(parseCategoryFilter('cooking')).toBeNull();
    expect(parseCategoryFilter('Bread')).toBeNull();
    expect(parseCategoryFilter('bread,tech')).toBeNull();
  });
});

describe('filterPostsByCategory', () => {
  it('returns every post when there is no filter', () => {
    expect(filterPostsByCategory(posts, null)).toEqual(posts);
  });

  it('keeps only the chosen category, preserving order', () => {
    expect(filterPostsByCategory(posts, 'bread').map((post) => post.id)).toEqual(['a', 'c']);
    expect(filterPostsByCategory(posts, 'tech').map((post) => post.id)).toEqual(['b']);
  });

  it('returns an empty list when nothing matches', () => {
    expect(filterPostsByCategory([posts[0]], 'tech')).toEqual([]);
  });
});

describe('POST_CATEGORIES', () => {
  it('lists bread then tech', () => {
    expect(POST_CATEGORIES).toEqual(['bread', 'tech']);
  });
});
