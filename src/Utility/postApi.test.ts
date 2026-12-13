type TokenUser = { getIdToken: () => Promise<string> };

const getIdToken = vi.hoisted(() => vi.fn<() => Promise<string>>());
const authMock = vi.hoisted(() => ({ currentUser: null as { getIdToken: () => Promise<string> } | null }));

vi.mock('../firebase', () => ({ auth: authMock }));

import { authorizedRequest } from './postApi';

describe('authorizedRequest', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    getIdToken.mockResolvedValue('token-123');
    const user: TokenUser = { getIdToken };
    authMock.currentUser = user;
  });

  it('sends the Bearer token and a JSON body', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue({ ok: true } as Response);

    await authorizedRequest('POST', 'api/posts', { title: 'Hi' });

    expect(fetchSpy).toHaveBeenCalledWith('/api/posts', {
      method: 'POST',
      headers: { Authorization: 'Bearer token-123', 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: 'Hi' }),
    });
  });

  it('sends no body or content type when there is no body', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue({ ok: true } as Response);

    await authorizedRequest('GET', 'api/posts/drafts');

    expect(fetchSpy).toHaveBeenCalledWith('/api/posts/drafts', {
      method: 'GET',
      headers: { Authorization: 'Bearer token-123' },
      body: undefined,
    });
  });

  it('throws the backend message when the request fails', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: false,
      status: 400,
      json: async () => ({ error: 'INVALID_POST', message: 'body must be at most 200000 characters' }),
    } as Response);

    await expect(authorizedRequest('POST', 'api/posts', {})).rejects.toThrow('body must be at most 200000 characters');
  });

  it('falls back to the status when the failure has no JSON message', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: false,
      status: 502,
      json: () => Promise.reject(new Error('not json')),
    } as Response);

    await expect(authorizedRequest('GET', 'api/posts/drafts')).rejects.toThrow('Request failed: 502');
  });

  it('refuses to call the API when nobody is signed in', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    authMock.currentUser = null;

    await expect(authorizedRequest('GET', 'api/posts/drafts')).rejects.toThrow('You need to sign in first.');
    expect(fetchSpy).not.toHaveBeenCalled();
  });
});
