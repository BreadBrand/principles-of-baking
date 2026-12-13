import { act, renderHook } from '@testing-library/react';
import { type Post, type PostInput } from '../types/post';

const authorizedRequestMock = vi.hoisted(() => vi.fn());
vi.mock('../Utility/postApi', () => ({ authorizedRequest: authorizedRequestMock }));

import useUpdatePost from './useUpdatePost';

const input: PostInput = {
  title: 'Hi',
  summary: 's',
  body: 'b',
  tags: [],
  category: 'tech',
  status: 'draft',
};

const saved = { id: 'p1', ...input } as unknown as Post;

describe('useUpdatePost', () => {
  beforeEach(() => {
    authorizedRequestMock.mockReset();
  });

  it('puts the input and returns the updated post', async () => {
    authorizedRequestMock.mockResolvedValue({ json: async () => saved });
    const { result } = renderHook(() => useUpdatePost());

    let outcome: Awaited<ReturnType<typeof result.current.updatePost>> | undefined;
    await act(async () => {
      outcome = await result.current.updatePost('p1', input);
    });

    expect(authorizedRequestMock).toHaveBeenCalledWith('PUT', 'api/posts/p1', input);
    expect(outcome).toEqual({ ok: true, data: saved });
    expect(result.current.loading).toBe(false);
    expect(result.current.error).toBeNull();
  });

  it('reports the failure message and keeps it in error state', async () => {
    authorizedRequestMock.mockRejectedValue(new Error('title is required'));
    const { result } = renderHook(() => useUpdatePost());

    let outcome: Awaited<ReturnType<typeof result.current.updatePost>> | undefined;
    await act(async () => {
      outcome = await result.current.updatePost('p1', input);
    });

    expect(outcome).toEqual({ ok: false, error: 'title is required' });
    expect(result.current.error).toBe('title is required');
    expect(result.current.loading).toBe(false);
  });

  it('clears the previous error when it runs again', async () => {
    authorizedRequestMock.mockRejectedValueOnce(new Error('boom'));
    authorizedRequestMock.mockResolvedValueOnce({ json: async () => saved });
    const { result } = renderHook(() => useUpdatePost());

    await act(async () => {
      await result.current.updatePost('p1', input);
    });
    await act(async () => {
      await result.current.updatePost('p1', input);
    });

    expect(result.current.error).toBeNull();
  });
});
