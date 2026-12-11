import { useEffect, useState } from 'react';
import { type PostSummary } from '../types/post';

const useFetchPosts = () => {
  const [posts, setPosts] = useState<PostSummary[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        const resp = await fetch('/api/posts');
        if (!resp.ok) throw new Error(`Request failed: ${resp.status}`);
        const data: PostSummary[] = await resp.json();
        if (!cancelled) setPosts(data);
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : 'Unknown Error');
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  return { posts, loading, error };
};

export default useFetchPosts;
