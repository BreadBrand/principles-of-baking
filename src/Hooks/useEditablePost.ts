import { useEffect, useState } from 'react';
import { type Post, type PostSummary } from '../types/post';
import { authorizedRequest } from '../Utility/postApi';

type EditableResult = {
  id: string;
  post: Post | null;
  notFound: boolean;
  error: string | null;
};

const fetchPublic = async (path: string): Promise<Response> => {
  const resp = await fetch(path);
  if (!resp.ok) throw new Error(`Request failed: ${resp.status}`);
  return resp;
};

const loadEditablePost = async (id: string): Promise<Post | null> => {
  const draftsResp = await authorizedRequest('GET', 'api/posts/drafts');
  const drafts: Post[] = await draftsResp.json();
  const draft = drafts.find((candidate) => candidate.id === id);
  if (draft) return draft;

  const listResp = await fetchPublic('/api/posts');
  const published: PostSummary[] = await listResp.json();
  const entry = published.find((candidate) => candidate.id === id);
  if (!entry) return null;

  const postResp = await fetchPublic(`/api/posts/${encodeURIComponent(entry.slug)}`);
  return postResp.json();
};

const useEditablePost = (id: string) => {
  const [result, setResult] = useState<EditableResult | null>(null);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        const post = await loadEditablePost(id);
        if (!cancelled) setResult({ id, post, notFound: post === null, error: null });
      } catch (e) {
        const message = e instanceof Error ? e.message : 'Unknown Error';
        if (!cancelled) setResult({ id, post: null, notFound: false, error: message });
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [id]);

  const current = result?.id === id ? result : null;

  return {
    post: current?.post ?? null,
    loading: current === null,
    notFound: current?.notFound ?? false,
    error: current?.error ?? null,
  };
};

export default useEditablePost;
