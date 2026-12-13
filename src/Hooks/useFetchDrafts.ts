import { useEffect, useState } from 'react';
import { type Post } from '../types/post';
import { authorizedRequest } from '../Utility/postApi';

const useFetchDrafts = () => {
  const [drafts, setDrafts] = useState<Post[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadCount, setReloadCount] = useState(0);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        const resp = await authorizedRequest('GET', 'api/posts/drafts');
        const data: Post[] = await resp.json();
        if (!cancelled) setDrafts(data);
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
  }, [reloadCount]);

  const reload = () => {
    setLoading(true);
    setError(null);
    setReloadCount((count) => count + 1);
  };

  return { drafts, loading, error, reload };
};

export default useFetchDrafts;
