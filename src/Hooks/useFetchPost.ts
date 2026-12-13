import { useEffect, useState } from 'react';
import { type Post } from '../types/post';

type PostResult = {
  slug: string;
  post: Post | null;
  notFound: boolean;
  error: string | null;
};

const useFetchPost = (slug: string) => {
  const [result, setResult] = useState<PostResult | null>(null);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        const resp = await fetch(`/api/posts/${encodeURIComponent(slug)}`);
        if (resp.status === 404) {
          if (!cancelled) setResult({ slug, post: null, notFound: true, error: null });
          return;
        }
        if (!resp.ok) throw new Error(`Request failed: ${resp.status}`);
        const post: Post = await resp.json();
        if (!cancelled) setResult({ slug, post, notFound: false, error: null });
      } catch (e) {
        const message = e instanceof Error ? e.message : 'Unknown Error';
        if (!cancelled) setResult({ slug, post: null, notFound: false, error: message });
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [slug]);

  const current = result?.slug === slug ? result : null;

  return {
    post: current?.post ?? null,
    loading: current === null,
    notFound: current?.notFound ?? false,
    error: current?.error ?? null,
  };
};

export default useFetchPost;
