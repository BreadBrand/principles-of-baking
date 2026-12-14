import { screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { renderWithIntl as render } from '../../test/renderWithIntl';
import { type Post } from '../../types/post';

const useFetchPostMock = vi.hoisted(() => vi.fn());
vi.mock('../../Hooks/useFetchPost', () => ({ default: useFetchPostMock }));
vi.mock('../MarkdownBody/lazyMarkdownBody', () => ({
  default: ({ source }: { source: string }) => <div data-testid="markdown-body">{source}</div>,
}));

import BlogPost from './blogPost';

const post: Post = {
  id: 'p1',
  slug: 'learning-go',
  title: 'Learning Go',
  summary: 'Notes on learning Go.',
  body: 'Hello **world**',
  tags: ['go'],
  category: 'bread',
  status: 'published',
  createdAt: '2026-03-04T12:00:00Z',
  updatedAt: '2026-03-04T12:00:00Z',
  publishedAt: '2026-03-04T12:00:00Z',
  userId: 'owner',
};

const renderPost = () =>
  render(
    <MemoryRouter initialEntries={['/blog/learning-go']}>
      <Routes>
        <Route path="/blog/:slug" element={<BlogPost />} />
      </Routes>
    </MemoryRouter>,
  );

describe('BlogPost', () => {
  it('asks for the post named in the URL', () => {
    useFetchPostMock.mockReturnValue({ post: null, loading: true, notFound: false, error: null });

    renderPost();

    expect(useFetchPostMock).toHaveBeenCalledWith('learning-go');
    expect(screen.getByRole('status')).toHaveTextContent('Loading…');
  });

  it('shows the post category', () => {
    useFetchPostMock.mockReturnValue({ post, loading: false, notFound: false, error: null });

    renderPost();

    expect(screen.getByText('Bread')).toBeInTheDocument();
  });

  it('renders the title, date, tags, body and a link back to the list', () => {
    useFetchPostMock.mockReturnValue({ post, loading: false, notFound: false, error: null });

    renderPost();

    expect(screen.getByRole('heading', { level: 1, name: 'Learning Go' })).toBeInTheDocument();
    expect(screen.getByText(/March 4, 2026/)).toBeInTheDocument();
    expect(screen.getByText('go')).toBeInTheDocument();
    expect(screen.getByTestId('markdown-body')).toHaveTextContent('Hello **world**');
    expect(screen.getByRole('link', { name: 'All posts' })).toHaveAttribute('href', '/blog');
  });

  it('shows the not-found page for an unknown or unpublished post', () => {
    useFetchPostMock.mockReturnValue({ post: null, loading: false, notFound: true, error: null });

    renderPost();

    expect(screen.getByRole('heading', { name: "This page didn't rise" })).toBeInTheDocument();
  });

  it('shows an error message when loading fails', () => {
    useFetchPostMock.mockReturnValue({ post: null, loading: false, notFound: false, error: 'Request failed: 500' });

    renderPost();

    expect(screen.getByRole('alert')).toHaveTextContent("The posts couldn't be loaded. Please try again later.");
  });
});

describe('BlogPost page title', () => {
  beforeEach(() => {
    document.title = 'The Bread Machine';
  });

  it('uses the post title once the post has loaded', () => {
    useFetchPostMock.mockReturnValue({ post, loading: false, notFound: false, error: null });

    renderPost();

    expect(document.title).toBe('Learning Go · The Bread Machine');
  });

  it('keeps the default title while the post is loading', () => {
    useFetchPostMock.mockReturnValue({ post: null, loading: true, notFound: false, error: null });

    renderPost();

    expect(document.title).toBe('The Bread Machine');
  });

  it('restores the default title when the page unmounts', () => {
    useFetchPostMock.mockReturnValue({ post, loading: false, notFound: false, error: null });

    const { unmount } = renderPost();
    unmount();

    expect(document.title).toBe('The Bread Machine');
  });
});
