import { useEffect } from 'react';
import { writeStoredDraft } from '../Utility/postDraftStorage';
import { type PostFormValues } from '../Utility/postForm';

export const AUTOSAVE_DELAY_MS = 1000;

const useDraftAutosave = (postId: string | null, values: PostFormValues, enabled: boolean): void => {
  useEffect(() => {
    if (!enabled) return undefined;
    const timer = setTimeout(() => writeStoredDraft(postId, values), AUTOSAVE_DELAY_MS);
    return () => clearTimeout(timer);
  }, [postId, values, enabled]);
};

export default useDraftAutosave;
