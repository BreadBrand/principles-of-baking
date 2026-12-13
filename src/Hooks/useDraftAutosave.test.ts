import { renderHook } from '@testing-library/react';
import { readStoredDraft } from '../Utility/postDraftStorage';
import { type PostFormValues } from '../Utility/postForm';
import useDraftAutosave, { AUTOSAVE_DELAY_MS } from './useDraftAutosave';

const values: PostFormValues = { title: 'Hi', summary: '', category: 'tech', tagsText: '', body: 'b' };

describe('useDraftAutosave', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('writes the form once typing has paused for the delay', () => {
    renderHook(() => useDraftAutosave('p1', values, true));

    vi.advanceTimersByTime(AUTOSAVE_DELAY_MS - 1);
    expect(readStoredDraft('p1')).toBeNull();

    vi.advanceTimersByTime(1);
    expect(readStoredDraft('p1')?.values).toEqual(values);
  });

  it('restarts the delay when the values change', () => {
    const { rerender } = renderHook(({ current }) => useDraftAutosave('p1', current, true), {
      initialProps: { current: values },
    });

    vi.advanceTimersByTime(AUTOSAVE_DELAY_MS - 100);
    rerender({ current: { ...values, body: 'more' } });
    vi.advanceTimersByTime(AUTOSAVE_DELAY_MS - 100);
    expect(readStoredDraft('p1')).toBeNull();

    vi.advanceTimersByTime(100);
    expect(readStoredDraft('p1')?.values.body).toBe('more');
  });

  it('writes nothing while disabled', () => {
    renderHook(() => useDraftAutosave('p1', values, false));

    vi.advanceTimersByTime(AUTOSAVE_DELAY_MS * 2);

    expect(readStoredDraft('p1')).toBeNull();
  });

  it('writes nothing after unmount', () => {
    const { unmount } = renderHook(() => useDraftAutosave('p1', values, true));
    unmount();

    vi.advanceTimersByTime(AUTOSAVE_DELAY_MS * 2);

    expect(readStoredDraft('p1')).toBeNull();
  });
});
