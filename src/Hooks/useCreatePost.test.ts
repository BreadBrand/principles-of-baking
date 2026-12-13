import { act, renderHook } from '@testing-library/react';
import { type Post, type PostInput } from '../types/post';

const authorizedRequestMock = vi.hoisted(() => vi.fn());
vi.mock('../Utility/postApi', () => ({ authorizedRequest: authorizedRequestMock }));

import useCreatePost from './useCreatePost';

const input: PostInput = {
  title: 'Hi',
  summary: 's',
  body: 'b',
  tags: [],
  category: 'tech',
  status: 'draft',
};

const saved = { id: 'p1', ...input } as unknown as Post;

describe('useCreatePost', () => {
  beforeEach(() => {
    authorizedRequestMock.mockReset();
  });

  it('posts the input and returns the created post', async () => {
    authorizedRequestMock.mockResolvedValue({ json: async () => saved });
    const { result } = renderHook(() => useCreatePost());

    let outcome: Awaited<ReturnType<typeof result.current.createPost>> | undefined;
    await act(async () => {
      outcome = await result.current.createPost(input);
    });

    expect(authorizedRequestMock).toHaveBeenCalledWith('POST', 'api/posts', input);
    expect(outcome).toEqual({ ok: true, data: saved });
    expect(result.current.loading).toBe(false);
    expect(result.current.error).toBeNull();
  });

  it('reports the failure message and keeps it in error state', async () => {
    authorizedRequestMock.mockRejectedValue(new Error('title is required'));
    const { result } = renderHook(() => useCreatePost());

    let outcome: Awaited<ReturnType<typeof result.current.createPost>> | undefined;
    await act(async () => {
      outcome = await result.current.createPost(input);
    });

    expect(outcome).toEqual({ ok: false, error: 'title is required' });
    expect(result.current.error).toBe('title is required');
    expect(result.current.loading).toBe(false);
  });

  it('clears the previous error when it runs again', async () => {
    authorizedRequestMock.mockRejectedValueOnce(new Error('boom'));
    authorizedRequestMock.mockResolvedValueOnce({ json: async () => saved });
    const { result } = renderHook(() => useCreatePost());

    await act(async () => {
      await result.current.createPost(input);
    });
    await act(async () => {
      await result.current.createPost(input);
    });

    expect(result.current.error).toBeNull();
  });
});
