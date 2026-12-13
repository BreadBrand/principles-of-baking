import { screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { renderWithIntl as render } from '../../test/renderWithIntl';
import { type PostSummary } from '../../types/post';

const useFetchPostsMock = vi.hoisted(() => vi.fn());
vi.mock('../../Hooks/useFetchPosts', () => ({ default: useFetchPostsMock }));

import BlogList from './blogList';

const post: PostSummary = {
  id: 'p1',
  slug: 'learning-go',
  title: 'Learning Go',
  summary: 'Notes on learning Go.',
  tags: ['go', 'backend'],
  category: 'tech',
  status: 'published',
  publishedAt: '2026-03-04T12:00:00Z',
  updatedAt: '2026-03-04T12:00:00Z',
};

const renderList = () =>
  render(
    <MemoryRouter>
      <BlogList />
    </MemoryRouter>,
  );

describe('BlogList', () => {
  it('shows a loading status while the posts load', () => {
    useFetchPostsMock.mockReturnValue({ posts: [], loading: true, error: null });

    renderList();

    expect(screen.getByRole('status')).toHaveTextContent('Loading…');
  });

  it('lists each post with a link, summary, date and tags', () => {
    useFetchPostsMock.mockReturnValue({ posts: [post], loading: false, error: null });

    renderList();

    expect(screen.getByRole('heading', { level: 1, name: 'Blog' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Learning Go' })).toHaveAttribute('href', '/blog/learning-go');
    expect(screen.getByText('Notes on learning Go.')).toBeInTheDocument();
    expect(screen.getByText(/March 4, 2026/)).toBeInTheDocument();
    expect(screen.getByText('go')).toBeInTheDocument();
    expect(screen.getByText('backend')).toBeInTheDocument();
  });

  it('shows an empty message when there are no posts', () => {
    useFetchPostsMock.mockReturnValue({ posts: [], loading: false, error: null });

    renderList();

    expect(screen.getByText('No posts yet. Check back soon.')).toBeInTheDocument();
  });

  it('shows an error message when loading fails', () => {
    useFetchPostsMock.mockReturnValue({ posts: [], loading: false, error: 'Request failed: 500' });

    renderList();

    expect(screen.getByRole('alert')).toHaveTextContent("The posts couldn't be loaded. Please try again later.");
  });
});
