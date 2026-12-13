import { screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { renderWithIntl as render } from '../../test/renderWithIntl';
import { type Post } from '../../types/post';

const useEditablePostMock = vi.hoisted(() => vi.fn());
vi.mock('../../Hooks/useEditablePost', () => ({ default: useEditablePostMock }));
vi.mock('./postEditor', () => ({
  default: ({ post }: { post: Post }) => <div data-testid="editor">{post.title}</div>,
}));

import EditPostPage from './editPostPage';

const renderPage = () =>
  render(
    <MemoryRouter initialEntries={['/blog/d1/edit']}>
      <Routes>
        <Route path="/blog/:id/edit" element={<EditPostPage />} />
      </Routes>
    </MemoryRouter>,
  );

describe('EditPostPage', () => {
  it('loads the post by the id in the URL', () => {
    useEditablePostMock.mockReturnValue({ post: null, loading: true, notFound: false, error: null });

    renderPage();

    expect(useEditablePostMock).toHaveBeenCalledWith('d1');
    expect(screen.getByRole('status')).toHaveTextContent('Loading…');
  });

  it('renders the editor with the loaded post', () => {
    useEditablePostMock.mockReturnValue({
      post: { id: 'd1', title: 'My draft' },
      loading: false,
      notFound: false,
      error: null,
    });

    renderPage();

    expect(screen.getByTestId('editor')).toHaveTextContent('My draft');
  });

  it('shows an error message when loading fails', () => {
    useEditablePostMock.mockReturnValue({ post: null, loading: false, notFound: false, error: 'Request failed: 500' });

    renderPage();

    expect(screen.getByRole('alert')).toHaveTextContent("The posts couldn't be loaded. Please try again later.");
  });

  it('does not render the editor for a missing post', () => {
    useEditablePostMock.mockReturnValue({ post: null, loading: false, notFound: true, error: null });

    renderPage();

    expect(screen.queryByTestId('editor')).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1, name: "This page didn't rise" })).toBeInTheDocument();
  });
});
