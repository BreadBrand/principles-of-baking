import { act, renderHook } from '@testing-library/react';

const authorizedRequestMock = vi.hoisted(() => vi.fn());
vi.mock('../Utility/postApi', () => ({ authorizedRequest: authorizedRequestMock }));

import useDeletePost from './useDeletePost';

describe('useDeletePost', () => {
  beforeEach(() => {
    authorizedRequestMock.mockReset();
  });

  it('deletes the post and reports success', async () => {
    authorizedRequestMock.mockResolvedValue({});
    const { result } = renderHook(() => useDeletePost());

    let outcome: Awaited<ReturnType<typeof result.current.deletePost>> | undefined;
    await act(async () => {
      outcome = await result.current.deletePost('p1');
    });

    expect(authorizedRequestMock).toHaveBeenCalledWith('DELETE', 'api/posts/p1');
    expect(outcome).toEqual({ ok: true, data: null });
    expect(result.current.loading).toBe(false);
    expect(result.current.error).toBeNull();
  });

  it('reports the failure message and keeps it in error state', async () => {
    authorizedRequestMock.mockRejectedValue(new Error('forbidden'));
    const { result } = renderHook(() => useDeletePost());

    let outcome: Awaited<ReturnType<typeof result.current.deletePost>> | undefined;
    await act(async () => {
      outcome = await result.current.deletePost('p1');
    });

    expect(outcome).toEqual({ ok: false, error: 'forbidden' });
    expect(result.current.error).toBe('forbidden');
    expect(result.current.loading).toBe(false);
  });
});
