import { auth } from '../firebase';
import { getAuthToken, buildApiUrl } from './apiClient';

type Method = 'GET' | 'POST' | 'PUT' | 'DELETE';

const readApiError = async (resp: Response): Promise<string> => {
  const data = await resp.json().catch(() => null);
  return typeof data?.message === 'string' && data.message ? data.message : `Request failed: ${resp.status}`;
};

export const authorizedRequest = async (method: Method, path: string, body?: unknown): Promise<Response> => {
  const idToken = await getAuthToken(auth.currentUser, 'You need to sign in first.');
  const hasBody = body !== undefined;
  const resp = await fetch(buildApiUrl(path), {
    method,
    headers: {
      Authorization: `Bearer ${idToken}`,
      ...(hasBody ? { 'Content-Type': 'application/json' } : {}),
    },
    body: hasBody ? JSON.stringify(body) : undefined,
  });
  if (!resp.ok) throw new Error(await readApiError(resp));
  return resp;
};
