import {
  clearStoredDraft,
  readStoredDraft,
  shouldOfferRestore,
  writeStoredDraft,
} from './postDraftStorage';
import { emptyFormValues, type PostFormValues } from './postForm';

const values: PostFormValues = { title: 'Hi', summary: 's', category: 'bread', tagsText: 'a', body: 'b' };

describe('postDraftStorage', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('round-trips a draft for a new post and for an existing post separately', () => {
    writeStoredDraft(null, values, 100);
    writeStoredDraft('p1', { ...values, title: 'Other' }, 200);

    expect(readStoredDraft(null)).toEqual({ values, savedAt: 100 });
    expect(readStoredDraft('p1')).toEqual({ values: { ...values, title: 'Other' }, savedAt: 200 });
  });

  it('returns null when nothing is stored', () => {
    expect(readStoredDraft('missing')).toBeNull();
  });

  it('clears a stored draft', () => {
    writeStoredDraft('p1', values, 1);
    clearStoredDraft('p1');

    expect(readStoredDraft('p1')).toBeNull();
  });

  it('ignores corrupt or wrongly shaped stored data', () => {
    localStorage.setItem('blogEditorDraft:new', '{not json');
    expect(readStoredDraft(null)).toBeNull();

    localStorage.setItem('blogEditorDraft:new', JSON.stringify({ values: { title: 1 }, savedAt: 'x' }));
    expect(readStoredDraft(null)).toBeNull();
  });

  it('survives storage that throws', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(() => {
      throw new Error('blocked');
    });

    expect(readStoredDraft('p1')).toBeNull();
    expect(() => writeStoredDraft('p1', values)).not.toThrow();
    expect(() => clearStoredDraft('p1')).not.toThrow();
  });
});

describe('shouldOfferRestore', () => {
  it('offers nothing when no copy is stored', () => {
    expect(shouldOfferRestore(null, null, emptyFormValues)).toBe(false);
  });

  it('does not offer a copy identical to the baseline', () => {
    expect(shouldOfferRestore({ values, savedAt: 5 }, null, values)).toBe(false);
  });

  it('offers a differing copy for a new post', () => {
    expect(shouldOfferRestore({ values, savedAt: 5 }, null, emptyFormValues)).toBe(true);
  });

  it('offers a differing copy only if it is newer than the server version', () => {
    const serverUpdatedAt = '2026-03-04T12:00:00Z';
    const after = Date.parse(serverUpdatedAt) + 1000;
    const before = Date.parse(serverUpdatedAt) - 1000;

    expect(shouldOfferRestore({ values, savedAt: after }, serverUpdatedAt, emptyFormValues)).toBe(true);
    expect(shouldOfferRestore({ values, savedAt: before }, serverUpdatedAt, emptyFormValues)).toBe(false);
  });
});
