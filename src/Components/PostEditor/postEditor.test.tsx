import { act, fireEvent, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router';
import { ToastContext } from '../../Context/ToastContext';
import { renderWithIntl as render } from '../../test/renderWithIntl';
import { type Post } from '../../types/post';
import { readStoredDraft, writeStoredDraft } from '../../Utility/postDraftStorage';
import { AUTOSAVE_DELAY_MS } from '../../Hooks/useDraftAutosave';

const createPostMock = vi.hoisted(() => vi.fn());
const updatePostMock = vi.hoisted(() => vi.fn());
const deletePostMock = vi.hoisted(() => vi.fn());
const busy = vi.hoisted(() => ({ creating: false, updating: false, deleting: false }));

vi.mock('../../Hooks/useCreatePost', () => ({
  default: () => ({ createPost: createPostMock, loading: busy.creating, error: null }),
}));
vi.mock('../../Hooks/useUpdatePost', () => ({
  default: () => ({ updatePost: updatePostMock, loading: busy.updating, error: null }),
}));
vi.mock('../../Hooks/useDeletePost', () => ({
  default: () => ({ deletePost: deletePostMock, loading: busy.deleting, error: null }),
}));
vi.mock('../MarkdownBody/lazyMarkdownBody', () => ({
  default: ({ source }: { source: string }) => <div data-testid="markdown-preview">{source}</div>,
}));

import PostEditor from './postEditor';

const addToast = vi.fn();

const draftPost: Post = {
  id: 'p1',
  slug: '',
  title: 'My draft',
  summary: 'A summary.',
  body: 'Draft body',
  category: 'tech',
  tags: ['go'],
  status: 'draft',
  createdAt: '2026-03-04T12:00:00Z',
  updatedAt: '2026-03-04T12:00:00Z',
  publishedAt: null,
  userId: 'owner',
};

const publishedPost: Post = {
  ...draftPost,
  id: 'p2',
  slug: 'my-post',
  title: 'My post',
  status: 'published',
  publishedAt: '2026-03-05T12:00:00Z',
};

const LocationProbe = () => <p data-testid="path">{useLocation().pathname}</p>;

const renderEditor = (post: Post | null) =>
  render(
    <ToastContext.Provider value={{ addToast }}>
      <MemoryRouter initialEntries={['/blog/editor']}>
        <Routes>
          <Route path="*" element={<PostEditor post={post} />} />
        </Routes>
        <LocationProbe />
      </MemoryRouter>
    </ToastContext.Provider>,
  );

const fill = (labelText: string, value: string) => {
  fireEvent.change(screen.getByLabelText(labelText), { target: { value } });
};

describe('PostEditor', () => {
  beforeEach(() => {
    localStorage.clear();
    addToast.mockReset();
    createPostMock.mockReset();
    updatePostMock.mockReset();
    deletePostMock.mockReset();
    busy.creating = false;
    busy.updating = false;
    busy.deleting = false;
  });

  describe('a new post', () => {
    it('starts empty with Save draft and Publish disabled', () => {
      renderEditor(null);

      expect(screen.getByRole('heading', { level: 1, name: 'New post' })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Save draft' })).toBeDisabled();
      expect(screen.getByRole('button', { name: 'Publish' })).toBeDisabled();
      expect(screen.queryByRole('button', { name: 'Delete' })).not.toBeInTheDocument();
    });

    it('enables Save draft once there is a title and a category, and Publish once it is complete', () => {
      renderEditor(null);

      fill('Title', 'Hello');
      fireEvent.change(screen.getByLabelText('Category'), { target: { value: 'bread' } });
      expect(screen.getByRole('button', { name: 'Save draft' })).toBeEnabled();
      expect(screen.getByRole('button', { name: 'Publish' })).toBeDisabled();

      fill('Summary', 'A summary');
      fill('Post (Markdown)', 'Some body');
      expect(screen.getByRole('button', { name: 'Publish' })).toBeEnabled();
    });

    it('saves a draft and moves to the edit page', async () => {
      createPostMock.mockResolvedValue({ ok: true, data: { ...draftPost, id: 'new-id' } });
      renderEditor(null);
      fill('Title', 'Hello');
      fireEvent.change(screen.getByLabelText('Category'), { target: { value: 'bread' } });
      fill('Tags (comma separated, optional)', 'a, b');

      fireEvent.click(screen.getByRole('button', { name: 'Save draft' }));

      expect(createPostMock).toHaveBeenCalledWith({
        title: 'Hello',
        summary: '',
        body: '',
        tags: ['a', 'b'],
        category: 'bread',
        status: 'draft',
      });
      await waitFor(() => expect(screen.getByTestId('path')).toHaveTextContent(/^\/blog\/new-id\/edit$/));
      expect(addToast).toHaveBeenCalledWith('Draft saved', 'success');
    });

    it('publishes and moves to the post page', async () => {
      createPostMock.mockResolvedValue({ ok: true, data: { ...publishedPost, slug: 'hello' } });
      renderEditor(null);
      fill('Title', 'Hello');
      fireEvent.change(screen.getByLabelText('Category'), { target: { value: 'tech' } });
      fill('Summary', 'A summary');
      fill('Post (Markdown)', 'Body');

      fireEvent.click(screen.getByRole('button', { name: 'Publish' }));

      expect(createPostMock).toHaveBeenCalledWith(expect.objectContaining({ status: 'published', category: 'tech' }));
      await waitFor(() => expect(screen.getByTestId('path').textContent).toBe('/blog/hello'));
      expect(addToast).toHaveBeenCalledWith('Post published', 'success');
    });

    it('keeps the form and the autosaved copy when saving fails, and shows the backend message', async () => {
      createPostMock.mockResolvedValue({ ok: false, error: 'body must be at most 200000 characters' });
      renderEditor(null);
      fill('Title', 'Hello');
      fireEvent.change(screen.getByLabelText('Category'), { target: { value: 'bread' } });
      writeStoredDraft(null, { title: 'Hello', summary: '', category: 'bread', tagsText: '', body: '' });

      fireEvent.click(screen.getByRole('button', { name: 'Save draft' }));

      await waitFor(() =>
        expect(addToast).toHaveBeenCalledWith('body must be at most 200000 characters', 'error'),
      );
      expect(screen.getByLabelText('Title')).toHaveValue('Hello');
      expect(readStoredDraft(null)).not.toBeNull();
      expect(screen.getByTestId('path')).toHaveTextContent('/blog/editor');
    });

    it('disables every action while a request is in flight', () => {
      busy.creating = true;
      renderEditor(null);
      fill('Title', 'Hello');
      fireEvent.change(screen.getByLabelText('Category'), { target: { value: 'bread' } });
      fill('Summary', 's');
      fill('Post (Markdown)', 'b');

      expect(screen.getByRole('button', { name: 'Save draft' })).toBeDisabled();
      expect(screen.getByRole('button', { name: 'Publish' })).toBeDisabled();
    });

    it('clears the autosaved copy after a successful save', async () => {
      createPostMock.mockResolvedValue({ ok: true, data: { ...draftPost, id: 'new-id' } });
      renderEditor(null);
      fill('Title', 'Hello');
      fireEvent.change(screen.getByLabelText('Category'), { target: { value: 'bread' } });
      writeStoredDraft(null, { title: 'Hello', summary: '', category: 'bread', tagsText: '', body: '' });

      fireEvent.click(screen.getByRole('button', { name: 'Save draft' }));

      await waitFor(() => expect(readStoredDraft(null)).toBeNull());
    });
  });

  describe('an existing draft', () => {
    it('loads the post and shows Save draft, Publish and Delete', () => {
      renderEditor(draftPost);

      expect(screen.getByRole('heading', { level: 1, name: 'Edit post' })).toBeInTheDocument();
      expect(screen.getByLabelText('Title')).toHaveValue('My draft');
      expect(screen.getByLabelText('Category')).toHaveValue('tech');
      expect(screen.getByLabelText('Tags (comma separated, optional)')).toHaveValue('go');
      expect(screen.getByRole('button', { name: 'Save draft' })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Publish' })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Delete' })).toBeInTheDocument();
      expect(screen.queryByRole('button', { name: 'Unpublish' })).not.toBeInTheDocument();
    });

    it('updates by id when saving the draft', async () => {
      updatePostMock.mockResolvedValue({ ok: true, data: { ...draftPost, title: 'Renamed' } });
      renderEditor(draftPost);
      fill('Title', 'Renamed');

      fireEvent.click(screen.getByRole('button', { name: 'Save draft' }));

      expect(updatePostMock).toHaveBeenCalledWith(
        'p1',
        expect.objectContaining({ title: 'Renamed', status: 'draft' }),
      );
      await waitFor(() => expect(addToast).toHaveBeenCalledWith('Draft saved', 'success'));
      expect(screen.getByTestId('path')).toHaveTextContent('/blog/editor');
    });

    it('publishes and moves to the post page', async () => {
      updatePostMock.mockResolvedValue({ ok: true, data: { ...publishedPost, id: 'p1', slug: 'my-draft' } });
      renderEditor(draftPost);

      fireEvent.click(screen.getByRole('button', { name: 'Publish' }));

      expect(updatePostMock).toHaveBeenCalledWith('p1', expect.objectContaining({ status: 'published' }));
      await waitFor(() => expect(screen.getByTestId('path')).toHaveTextContent(/^\/blog\/my-draft$/));
    });

    it('deletes after confirmation and returns to the blog', async () => {
      deletePostMock.mockResolvedValue({ ok: true, data: null });
      renderEditor(draftPost);

      fireEvent.click(screen.getByRole('button', { name: 'Delete' }));
      expect(deletePostMock).not.toHaveBeenCalled();
      fireEvent.click(screen.getByRole('button', { name: 'Yes, delete' }));

      expect(deletePostMock).toHaveBeenCalledWith('p1');
      await waitFor(() => expect(screen.getByTestId('path').textContent).toBe('/blog'));
      await waitFor(() => expect(addToast).toHaveBeenCalledWith('Post deleted', 'success'));
    });

    it('keeps the editor open and shows the error when deleting fails', async () => {
      deletePostMock.mockResolvedValue({ ok: false, error: 'Request failed: 500' });
      renderEditor(draftPost);

      fireEvent.click(screen.getByRole('button', { name: 'Delete' }));
      fireEvent.click(screen.getByRole('button', { name: 'Yes, delete' }));

      await waitFor(() => expect(addToast).toHaveBeenCalledWith('Request failed: 500', 'error'));
      expect(screen.getByTestId('path')).toHaveTextContent('/blog/editor');
    });
  });

  describe('a published post', () => {
    it('shows Save changes and Unpublish instead of Save draft and Publish', () => {
      renderEditor(publishedPost);

      expect(screen.getByRole('button', { name: 'Save changes' })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Unpublish' })).toBeInTheDocument();
      expect(screen.queryByRole('button', { name: 'Save draft' })).not.toBeInTheDocument();
      expect(screen.queryByRole('button', { name: 'Publish' })).not.toBeInTheDocument();
    });

    it('saves changes in place and stays published', async () => {
      updatePostMock.mockResolvedValue({ ok: true, data: { ...publishedPost, title: 'Edited' } });
      renderEditor(publishedPost);
      fill('Title', 'Edited');

      fireEvent.click(screen.getByRole('button', { name: 'Save changes' }));

      expect(updatePostMock).toHaveBeenCalledWith('p2', expect.objectContaining({ title: 'Edited', status: 'published' }));
      await waitFor(() => expect(addToast).toHaveBeenCalledWith('Changes saved', 'success'));
      expect(screen.getByTestId('path')).toHaveTextContent('/blog/editor');
    });

    it('unpublishes into a draft and then offers Publish again', async () => {
      updatePostMock.mockResolvedValue({ ok: true, data: { ...publishedPost, status: 'draft' } });
      renderEditor(publishedPost);

      fireEvent.click(screen.getByRole('button', { name: 'Unpublish' }));

      expect(updatePostMock).toHaveBeenCalledWith('p2', expect.objectContaining({ status: 'draft' }));
      await waitFor(() => expect(addToast).toHaveBeenCalledWith('Post unpublished', 'success'));
      expect(await screen.findByRole('button', { name: 'Publish' })).toBeInTheDocument();
    });
  });

  describe('typing while a save is in flight', () => {
    const deferred = <Value,>() => {
      let resolve!: (value: Value) => void;
      const promise = new Promise<Value>((done) => {
        resolve = done;
      });
      return { promise, resolve };
    };

    it('keeps newer text and the unsaved-changes guard after saving an existing post', async () => {
      const pending = deferred<{ ok: true; data: Post }>();
      updatePostMock.mockReturnValue(pending.promise);
      renderEditor(draftPost);
      fill('Title', 'First');
      writeStoredDraft('p1', { title: 'First', summary: '', category: 'tech', tagsText: '', body: '' });

      fireEvent.click(screen.getByRole('button', { name: 'Save draft' }));
      fill('Title', 'First and more');
      await act(async () => {
        pending.resolve({ ok: true, data: { ...draftPost, title: 'First' } });
      });

      await waitFor(() => expect(addToast).toHaveBeenCalledWith('Draft saved', 'success'));
      expect(screen.getByLabelText('Title')).toHaveValue('First and more');
      const leaving = new Event('beforeunload', { cancelable: true });
      window.dispatchEvent(leaving);
      expect(leaving.defaultPrevented).toBe(true);
      expect(readStoredDraft('p1')).not.toBeNull();
    });

    it('stores newer text under the new id after creating a post', async () => {
      const pending = deferred<{ ok: true; data: Post }>();
      createPostMock.mockReturnValue(pending.promise);
      renderEditor(null);
      fill('Title', 'Hello');
      fireEvent.change(screen.getByLabelText('Category'), { target: { value: 'bread' } });

      fireEvent.click(screen.getByRole('button', { name: 'Save draft' }));
      fill('Title', 'Hello again');
      await act(async () => {
        pending.resolve({ ok: true, data: { ...draftPost, id: 'new-id' } });
      });

      await waitFor(() => expect(screen.getByTestId('path').textContent).toBe('/blog/new-id/edit'));
      expect(readStoredDraft('new-id')?.values.title).toBe('Hello again');
      expect(readStoredDraft(null)).toBeNull();
    });
  });

  describe('autosave', () => {
    beforeEach(() => {
      vi.useFakeTimers();
    });

    afterEach(() => {
      vi.useRealTimers();
      vi.restoreAllMocks();
    });

    it('stores the form shortly after typing and not before', () => {
      renderEditor(null);

      fill('Title', 'Hello');
      expect(readStoredDraft(null)).toBeNull();

      act(() => {
        vi.advanceTimersByTime(AUTOSAVE_DELAY_MS + 50);
      });

      expect(readStoredDraft(null)?.values.title).toBe('Hello');
    });

    it('stores nothing for an untouched existing post', () => {
      renderEditor(draftPost);

      act(() => {
        vi.advanceTimersByTime(AUTOSAVE_DELAY_MS * 3);
      });

      expect(readStoredDraft('p1')).toBeNull();
    });

    it('offers to restore a newer stored copy and applies it on request', () => {
      writeStoredDraft('p1', { title: 'Unsaved title', summary: 's', category: 'bread', tagsText: '', body: 'x' }, Date.now());
      renderEditor(draftPost);

      expect(screen.getByRole('status')).toHaveTextContent('A newer unsaved copy of this post was found in this browser.');
      expect(screen.getByLabelText('Title')).toHaveValue('My draft');

      fireEvent.click(screen.getByRole('button', { name: 'Restore it' }));

      expect(screen.getByLabelText('Title')).toHaveValue('Unsaved title');
      expect(screen.queryByRole('status')).not.toBeInTheDocument();
    });

    it('discards the stored copy on request', () => {
      writeStoredDraft('p1', { title: 'Unsaved title', summary: 's', category: 'bread', tagsText: '', body: 'x' }, Date.now());
      renderEditor(draftPost);

      fireEvent.click(screen.getByRole('button', { name: 'Discard it' }));

      expect(screen.getByLabelText('Title')).toHaveValue('My draft');
      expect(readStoredDraft('p1')).toBeNull();
    });

    it('does not overwrite the stored copy while the restore choice is pending', () => {
      writeStoredDraft('p1', { title: 'Unsaved title', summary: 's', category: 'bread', tagsText: '', body: 'x' }, Date.now());
      renderEditor(draftPost);

      act(() => {
        vi.advanceTimersByTime(AUTOSAVE_DELAY_MS * 3);
      });

      expect(readStoredDraft('p1')?.values.title).toBe('Unsaved title');
    });

    it('does not offer a stored copy older than the server version', () => {
      writeStoredDraft('p1', { title: 'Old', summary: 's', category: 'bread', tagsText: '', body: 'x' }, Date.parse('2026-03-01T00:00:00Z'));
      renderEditor(draftPost);

      expect(screen.queryByRole('status')).not.toBeInTheDocument();
    });

    it('keeps working when storage throws', () => {
      vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
        throw new Error('blocked');
      });
      vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
        throw new Error('blocked');
      });
      renderEditor(null);

      fill('Title', 'Hello');
      act(() => {
        vi.advanceTimersByTime(AUTOSAVE_DELAY_MS + 50);
      });

      expect(screen.getByLabelText('Title')).toHaveValue('Hello');
    });
  });

  describe('preview and leaving', () => {
    it('renders the body through the shared Markdown component', () => {
      renderEditor(null);

      fill('Post (Markdown)', 'Hello **world**');

      expect(screen.getByTestId('markdown-preview')).toHaveTextContent('Hello **world**');
    });

    it('switches between the write and preview tabs', () => {
      renderEditor(null);

      const preview = screen.getByRole('tab', { name: 'Preview' });
      const write = screen.getByRole('tab', { name: 'Write' });
      expect(write).toHaveAttribute('aria-selected', 'true');

      fireEvent.click(preview);

      expect(preview).toHaveAttribute('aria-selected', 'true');
      expect(write).toHaveAttribute('aria-selected', 'false');
    });

    it('asks the browser to confirm leaving only while there are unsaved changes', () => {
      renderEditor(draftPost);

      const clean = new Event('beforeunload', { cancelable: true });
      window.dispatchEvent(clean);
      expect(clean.defaultPrevented).toBe(false);

      fill('Title', 'Changed');

      const dirty = new Event('beforeunload', { cancelable: true });
      window.dispatchEvent(dirty);
      expect(dirty.defaultPrevented).toBe(true);
    });
  });
});
