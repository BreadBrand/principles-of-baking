import { act, renderHook, waitFor } from '@testing-library/react';
import useFetchPost from './useFetchPost';
import { type Post } from '../types/post';

const post: Post = {
  id: 'p1',
  slug: 'learning-go',
  title: 'Learning Go',
  summary: 'Notes on learning Go.',
  body: 'Hello **world**',
  tags: ['go'],
  category: 'tech',
  status: 'published',
  createdAt: '2026-03-04T12:00:00Z',
  updatedAt: '2026-03-04T12:00:00Z',
  publishedAt: '2026-03-04T12:00:00Z',
  userId: 'owner',
};

describe('useFetchPost', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('returns the post for the slug', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => post,
    } as Response);

    const { result } = renderHook(() => useFetchPost('learning-go'));

    expect(result.current.loading).toBe(true);
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.post).toEqual(post);
    expect(result.current.notFound).toBe(false);
    expect(result.current.error).toBeNull();
    expect(globalThis.fetch).toHaveBeenCalledWith('/api/posts/learning-go');
  });

  it('encodes the slug in the request path', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({ ok: false, status: 404 } as Response);

    renderHook(() => useFetchPost('a/b?c'));

    await waitFor(() => expect(globalThis.fetch).toHaveBeenCalledWith('/api/posts/a%2Fb%3Fc'));
  });

  it('reports notFound for a 404', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({ ok: false, status: 404 } as Response);

    const { result } = renderHook(() => useFetchPost('missing'));

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.notFound).toBe(true);
    expect(result.current.post).toBeNull();
    expect(result.current.error).toBeNull();
  });

  it('reports an error for other failures', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({ ok: false, status: 500 } as Response);

    const { result } = renderHook(() => useFetchPost('learning-go'));

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.notFound).toBe(false);
    expect(result.current.error).toBe('Request failed: 500');
  });

  it('loads again when the slug changes', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => ({
      ok: true,
      status: 200,
      json: async () => ({ ...post, slug: String(input).split('/').pop() }),
    }) as Response);

    const { result, rerender } = renderHook(({ slug }) => useFetchPost(slug), {
      initialProps: { slug: 'first' },
    });
    await waitFor(() => expect(result.current.post?.slug).toBe('first'));

    rerender({ slug: 'second' });

    expect(result.current.loading).toBe(true);
    expect(result.current.post).toBeNull();
    await waitFor(() => expect(result.current.post?.slug).toBe('second'));
  });

  it('ignores a late response for a slug that is no longer current', async () => {
    let resolveFirst: (value: Response) => void = () => {};
    const pendingFirst = new Promise<Response>((resolve) => {
      resolveFirst = resolve;
    });
    vi.spyOn(globalThis, 'fetch').mockImplementation((input) => {
      if (String(input).endsWith('/first')) return pendingFirst;
      return Promise.resolve({
        ok: true,
        status: 200,
        json: async () => ({ ...post, slug: 'second' }),
      } as Response);
    });

    const { result, rerender } = renderHook(({ slug }) => useFetchPost(slug), {
      initialProps: { slug: 'first' },
    });
    rerender({ slug: 'second' });
    await waitFor(() => expect(result.current.post?.slug).toBe('second'));

    await act(async () => {
      resolveFirst({
        ok: true,
        status: 200,
        json: async () => ({ ...post, slug: 'first' }),
      } as Response);
      await pendingFirst;
    });

    expect(result.current.post?.slug).toBe('second');
    expect(result.current.loading).toBe(false);
  });
});
