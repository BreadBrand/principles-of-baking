import { act, renderHook, waitFor } from '@testing-library/react';
import useFetchPosts from './useFetchPosts';
import { type PostSummary } from '../types/post';

const summary: PostSummary = {
  id: 'p1',
  slug: 'learning-go',
  title: 'Learning Go',
  summary: 'Notes on learning Go.',
  tags: ['go'],
  category: 'tech',
  status: 'published',
  publishedAt: '2026-03-04T12:00:00Z',
  updatedAt: '2026-03-04T12:00:00Z',
};

describe('useFetchPosts', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('returns the published posts', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      json: async () => [summary],
    } as Response);

    const { result } = renderHook(() => useFetchPosts());

    expect(result.current.loading).toBe(true);
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.posts).toEqual([summary]);
    expect(result.current.error).toBeNull();
    expect(globalThis.fetch).toHaveBeenCalledWith('/api/posts');
  });

  it('exposes an error when the server answers with a failure', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({ ok: false, status: 500 } as Response);

    const { result } = renderHook(() => useFetchPosts());

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.posts).toEqual([]);
    expect(result.current.error).toBe('Request failed: 500');
  });

  it('exposes an error when the network is down', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('offline'));

    const { result } = renderHook(() => useFetchPosts());

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.error).toBe('offline');
  });

  it('loads again when reload is called', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      json: async () => [summary],
    } as Response);
    const { result } = renderHook(() => useFetchPosts());
    await waitFor(() => expect(result.current.loading).toBe(false));

    fetchSpy.mockResolvedValue({ ok: true, json: async () => [] } as Response);
    act(() => result.current.reload());

    await waitFor(() => expect(result.current.posts).toEqual([]));
    expect(fetchSpy).toHaveBeenCalledTimes(2);
  });
});
