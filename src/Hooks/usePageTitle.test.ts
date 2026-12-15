import { renderHook } from '@testing-library/react';
import usePageTitle, { formatPageTitle } from './usePageTitle';

const DEFAULT_TITLE = 'The Bread Machine';

describe('formatPageTitle', () => {
  it('appends the site name after a middle dot', () => {
    expect(formatPageTitle('Blog')).toBe('Blog · The Bread Machine');
  });

  it('uses the site name alone for a null or empty title', () => {
    expect(formatPageTitle(null)).toBe(DEFAULT_TITLE);
    expect(formatPageTitle('')).toBe(DEFAULT_TITLE);
  });
});

describe('usePageTitle', () => {
  beforeEach(() => {
    document.title = DEFAULT_TITLE;
  });

  it('sets the document title', () => {
    renderHook(() => usePageTitle('Blog'));

    expect(document.title).toBe('Blog · The Bread Machine');
  });

  it('follows changes to the title', () => {
    const { rerender } = renderHook(({ title }) => usePageTitle(title), {
      initialProps: { title: 'First post' as string | null },
    });

    rerender({ title: 'Second post' });
    expect(document.title).toBe('Second post · The Bread Machine');

    rerender({ title: null });
    expect(document.title).toBe(DEFAULT_TITLE);
  });

  it('restores the default title on unmount', () => {
    const { unmount } = renderHook(() => usePageTitle('Blog'));

    unmount();

    expect(document.title).toBe(DEFAULT_TITLE);
  });

  it('leaves no stale title when one page replaces another', () => {
    const first = renderHook(() => usePageTitle('Post A'));
    first.unmount();
    renderHook(() => usePageTitle('Post B'));

    expect(document.title).toBe('Post B · The Bread Machine');
  });
});
