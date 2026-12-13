import { fireEvent, screen } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router';
import { renderWithIntl as render } from '../../test/renderWithIntl';
import { type PostSummary } from '../../types/post';

const useFetchPostsMock = vi.hoisted(() => vi.fn());
vi.mock('../../Hooks/useFetchPosts', () => ({ default: useFetchPostsMock }));

const useIsOwnerMock = vi.hoisted(() => vi.fn());
vi.mock('../../Hooks/useIsOwner', () => ({ useIsOwner: useIsOwnerMock }));
vi.mock('../OwnerDrafts/ownerDrafts', () => ({
  default: () => <div data-testid="owner-drafts" />,
}));
vi.mock('../PostOwnerActions/postOwnerActions', () => ({
  default: ({ id }: { id: string }) => <span data-testid={`actions-${id}`} />,
}));

import BlogList from './blogList';

const basePost: PostSummary = {
  id: 'p1',
  slug: 'learning-go',
  title: 'Learning Go',
  summary: 'Notes on learning Go.',
  category: 'tech',
  tags: ['go', 'backend'],
  status: 'published',
  publishedAt: '2026-03-04T12:00:00Z',
  updatedAt: '2026-03-04T12:00:00Z',
};

const breadPost: PostSummary = {
  ...basePost,
  id: 'p2',
  slug: 'first-sourdough',
  title: 'First sourdough',
  summary: 'A first loaf.',
  category: 'bread',
  tags: [],
};

const LocationProbe = () => <p data-testid="location">{useLocation().search}</p>;

const renderList = (entry = '/blog') =>
  render(
    <MemoryRouter initialEntries={[entry]}>
      <BlogList />
      <LocationProbe />
    </MemoryRouter>,
  );

const withPosts = (posts: PostSummary[]) =>
  useFetchPostsMock.mockReturnValue({ posts, loading: false, error: null, reload: vi.fn() });

describe('BlogList', () => {
  beforeEach(() => useIsOwnerMock.mockReturnValue(false));

  it('shows no owner controls to a visitor', () => {
    withPosts([basePost]);

    renderList();

    expect(screen.queryByRole('link', { name: 'New post' })).not.toBeInTheDocument();
    expect(screen.queryByTestId('owner-drafts')).not.toBeInTheDocument();
    expect(screen.queryByTestId('actions-p1')).not.toBeInTheDocument();
  });

  it('shows the owner a New post link, the drafts section and actions on each post', () => {
    useIsOwnerMock.mockReturnValue(true);
    withPosts([basePost]);

    renderList();

    expect(screen.getByRole('link', { name: 'New post' })).toHaveAttribute('href', '/blog/new');
    expect(screen.getByTestId('owner-drafts')).toBeInTheDocument();
    expect(screen.getByTestId('actions-p1')).toBeInTheDocument();
  });

  it('shows the owner the New post link even when there are no posts yet', () => {
    useIsOwnerMock.mockReturnValue(true);
    withPosts([]);

    renderList();

    expect(screen.getByRole('link', { name: 'New post' })).toBeInTheDocument();
  });

  it('shows a loading status while the posts load', () => {
    useFetchPostsMock.mockReturnValue({ posts: [], loading: true, error: null, reload: vi.fn() });

    renderList();

    expect(screen.getByRole('status')).toHaveTextContent('Loading…');
  });

  it('lists each post with a link, summary, date, category and tags', () => {
    withPosts([basePost]);

    renderList();

    expect(screen.getByRole('heading', { level: 1, name: 'Blog' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Learning Go' })).toHaveAttribute('href', '/blog/learning-go');
    expect(screen.getByText('Notes on learning Go.')).toBeInTheDocument();
    expect(screen.getByText(/March 4, 2026/)).toBeInTheDocument();
    expect(screen.getByText('go')).toBeInTheDocument();
    expect(screen.getByText('backend')).toBeInTheDocument();
    expect(screen.getAllByText('Tech').length).toBeGreaterThan(0);
  });

  it('shows an empty message and no chips when there are no posts', () => {
    withPosts([]);

    renderList();

    expect(screen.getByText('No posts yet. Check back soon.')).toBeInTheDocument();
    expect(screen.queryByRole('group', { name: 'Filter posts by category' })).not.toBeInTheDocument();
  });

  it('shows an error message when loading fails', () => {
    useFetchPostsMock.mockReturnValue({ posts: [], loading: false, error: 'Request failed: 500', reload: vi.fn() });

    renderList();

    expect(screen.getByRole('alert')).toHaveTextContent("The posts couldn't be loaded. Please try again later.");
  });

  it('shows every post when no category is in the URL', () => {
    withPosts([basePost, breadPost]);

    renderList();

    expect(screen.getByRole('link', { name: 'Learning Go' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'First sourdough' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'All' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('filters by the category in the URL', () => {
    withPosts([basePost, breadPost]);

    renderList('/blog?category=bread');

    expect(screen.queryByRole('link', { name: 'Learning Go' })).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'First sourdough' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Bread' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('treats an unknown category in the URL as All', () => {
    withPosts([basePost, breadPost]);

    renderList('/blog?category=cooking');

    expect(screen.getByRole('link', { name: 'Learning Go' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'First sourdough' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'All' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('writes the chosen chip to the URL and clears it for All', () => {
    withPosts([basePost, breadPost]);
    renderList();

    fireEvent.click(screen.getByRole('button', { name: 'Tech' }));
    expect(screen.getByTestId('location')).toHaveTextContent('?category=tech');
    expect(screen.queryByRole('link', { name: 'First sourdough' })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'All' }));
    expect(screen.getByTestId('location')).toHaveTextContent('');
    expect(screen.getByRole('link', { name: 'First sourdough' })).toBeInTheDocument();
  });

  it('says so when the chosen category has no posts yet', () => {
    withPosts([basePost]);

    renderList('/blog?category=bread');

    expect(screen.getByText('No posts in this category yet.')).toBeInTheDocument();
    expect(screen.queryByText('No posts yet. Check back soon.')).not.toBeInTheDocument();
  });

  it('still lists a legacy post that has no category', () => {
    withPosts([{ ...basePost, category: '' as unknown as PostSummary['category'] }]);

    renderList();

    expect(screen.getByRole('link', { name: 'Learning Go' })).toBeInTheDocument();
  });
});
