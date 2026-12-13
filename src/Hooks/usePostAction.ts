import { useState } from 'react';

export type ActionResult<T> = { ok: true; data: T } | { ok: false; error: string };

const usePostAction = <Args extends unknown[], Result>(run: (...args: Args) => Promise<Result>) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const execute = async (...args: Args): Promise<ActionResult<Result>> => {
    setLoading(true);
    setError(null);
    try {
      return { ok: true, data: await run(...args) };
    } catch (e) {
      const message = e instanceof Error ? e.message : 'Unknown Error';
      setError(message);
      return { ok: false, error: message };
    } finally {
      setLoading(false);
    }
  };

  return { execute, loading, error };
};

export default usePostAction;
