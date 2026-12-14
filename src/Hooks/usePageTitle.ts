import { useEffect } from 'react';
import { PROPER_NOUNS } from '../Constants/untranslated';

export function formatPageTitle(title: string | null): string {
  return title ? `${title} · ${PROPER_NOUNS.siteName}` : PROPER_NOUNS.siteName;
}

const usePageTitle = (title: string | null) => {
  useEffect(() => {
    document.title = formatPageTitle(title);
    return () => {
      document.title = formatPageTitle(null);
    };
  }, [title]);
};

export default usePageTitle;
