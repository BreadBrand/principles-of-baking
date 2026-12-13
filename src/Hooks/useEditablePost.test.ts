import { renderHook, waitFor } from '@testing-library/react';
import { type Post, type PostSummary } from '../types/post';

const authorizedRequestMock = vi.hoisted(() => vi.fn());
vi.mock('../Utility/postApi', () => ({ authorizedRequest: authorizedRequestMock }));

import useEditablePost from './useEditablePost';

const draft = { id: 'd1', title: 'Draft', status: 'draft', body: 'draft body' } as unknown as Post;
const summary = { id: 'p1', slug: 'my-post', status: 'published' } as unknown as PostSummary;
const full = { id: 'p1', slug: 'my-post', status: 'published', body: 'full body' } as unknown as Post;

const respond = (data: unknown, ok = true, status = 200) =>
  ({ ok, status, json: async () => data }) as Response;

describe('useEditablePost', () => {
  beforeEach(() => {
    authorizedRequestMock.mockReset();
    vi.restoreAllMocks();
  });

  it('returns a draft straight from the drafts list', async () => {
    authorizedRequestMock.mockResolvedValue(respond([draft]));
    const fetchSpy = vi.spyOn(globalThis, 'fetch');

    const { result } = renderHook(() => useEditablePost('d1'));

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(authorizedRequestMock).toHaveBeenCalledWith('GET', 'api/posts/drafts');
    expect(result.current.post).toEqual(draft);
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('finds a published post in the list and fetches its body by slug', async () => {
    authorizedRequestMock.mockResolvedValue(respond([draft]));
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(respond([summary]))
      .mockResolvedValueOnce(respond(full));

    const { result } = renderHook(() => useEditablePost('p1'));

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(fetchSpy).toHaveBeenNthCalledWith(1, '/api/posts');
    expect(fetchSpy).toHaveBeenNthCalledWith(2, '/api/posts/my-post');
    expect(result.current.post).toEqual(full);
  });

  it('reports not found when the id is in neither list', async () => {
    authorizedRequestMock.mockResolvedValue(respond([]));
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(respond([summary]));

    const { result } = renderHook(() => useEditablePost('missing'));

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.notFound).toBe(true);
    expect(result.current.post).toBeNull();
  });

  it('reports an error when a request fails', async () => {
    authorizedRequestMock.mockRejectedValue(new Error('Request failed: 500'));

    const { result } = renderHook(() => useEditablePost('d1'));

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.error).toBe('Request failed: 500');
    expect(result.current.notFound).toBe(false);
  });

  it('reports an error when the published list fails to load', async () => {
    authorizedRequestMock.mockResolvedValue(respond([]));
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(respond(null, false, 503));

    const { result } = renderHook(() => useEditablePost('p1'));

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.error).toBe('Request failed: 503');
  });

  it('never exposes the result of a previous id', async () => {
    let resolveFirst: (value: Response) => void = () => undefined;
    authorizedRequestMock
      .mockImplementationOnce(() => new Promise<Response>((resolve) => { resolveFirst = resolve; }))
      .mockResolvedValueOnce(respond([{ ...draft, id: 'd2', title: 'Second' }]));

    const { result, rerender } = renderHook(({ id }) => useEditablePost(id), { initialProps: { id: 'd1' } });
    rerender({ id: 'd2' });
    await waitFor(() => expect(result.current.post?.id).toBe('d2'));

    resolveFirst(respond([draft]));
    await Promise.resolve();

    expect(result.current.post?.id).toBe('d2');
  });
});
