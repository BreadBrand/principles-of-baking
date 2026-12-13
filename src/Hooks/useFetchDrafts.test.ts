import { act, renderHook, waitFor } from '@testing-library/react';
import { type Post } from '../types/post';

const authorizedRequestMock = vi.hoisted(() => vi.fn());
vi.mock('../Utility/postApi', () => ({ authorizedRequest: authorizedRequestMock }));

import useFetchDrafts from './useFetchDrafts';

const draft = { id: 'd1', title: 'Draft', status: 'draft' } as unknown as Post;

describe('useFetchDrafts', () => {
  beforeEach(() => {
    authorizedRequestMock.mockReset();
  });

  it('loads the drafts with the auth helper', async () => {
    authorizedRequestMock.mockResolvedValue({ json: async () => [draft] });

    const { result } = renderHook(() => useFetchDrafts());

    expect(result.current.loading).toBe(true);
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(authorizedRequestMock).toHaveBeenCalledWith('GET', 'api/posts/drafts');
    expect(result.current.drafts).toEqual([draft]);
    expect(result.current.error).toBeNull();
  });

  it('reports a failure', async () => {
    authorizedRequestMock.mockRejectedValue(new Error('Request failed: 500'));

    const { result } = renderHook(() => useFetchDrafts());

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.error).toBe('Request failed: 500');
    expect(result.current.drafts).toEqual([]);
  });

  it('loads again when reload is called', async () => {
    authorizedRequestMock.mockResolvedValue({ json: async () => [draft] });
    const { result } = renderHook(() => useFetchDrafts());
    await waitFor(() => expect(result.current.loading).toBe(false));

    authorizedRequestMock.mockResolvedValue({ json: async () => [] });
    act(() => result.current.reload());

    await waitFor(() => expect(result.current.drafts).toEqual([]));
    expect(authorizedRequestMock).toHaveBeenCalledTimes(2);
  });
});
