import { fireEvent, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { ToastContext } from '../../Context/ToastContext';
import { renderWithIntl as render } from '../../test/renderWithIntl';

const deletePostMock = vi.hoisted(() => vi.fn());
vi.mock('../../Hooks/useDeletePost', () => ({
  default: () => ({ deletePost: deletePostMock, loading: false, error: null }),
}));

import PostOwnerActions from './postOwnerActions';

const addToast = vi.fn();
const onDeleted = vi.fn();

const renderActions = () =>
  render(
    <ToastContext.Provider value={{ addToast }}>
      <MemoryRouter>
        <PostOwnerActions id="p1" onDeleted={onDeleted} />
      </MemoryRouter>
    </ToastContext.Provider>,
  );

const confirmDelete = () => {
  fireEvent.click(screen.getByRole('button', { name: 'Delete' }));
  fireEvent.click(screen.getByRole('button', { name: 'Yes, delete' }));
};

describe('PostOwnerActions', () => {
  beforeEach(() => {
    addToast.mockReset();
    onDeleted.mockReset();
    deletePostMock.mockReset();
  });

  it('links to the editor for the post', () => {
    renderActions();

    expect(screen.getByRole('link', { name: 'Edit' })).toHaveAttribute('href', '/blog/p1/edit');
  });

  it('deletes after confirmation, toasts and tells the list', async () => {
    deletePostMock.mockResolvedValue({ ok: true, data: null });
    renderActions();

    confirmDelete();

    expect(deletePostMock).toHaveBeenCalledWith('p1');
    await waitFor(() => expect(onDeleted).toHaveBeenCalledTimes(1));
    expect(addToast).toHaveBeenCalledWith('Post deleted', 'success');
  });

  it('shows the error and does not refresh the list when deleting fails', async () => {
    deletePostMock.mockResolvedValue({ ok: false, error: 'Request failed: 500' });
    renderActions();

    confirmDelete();

    await waitFor(() => expect(addToast).toHaveBeenCalledWith('Request failed: 500', 'error'));
    expect(onDeleted).not.toHaveBeenCalled();
  });
});
