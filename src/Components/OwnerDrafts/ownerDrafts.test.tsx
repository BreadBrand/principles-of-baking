import { screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { renderWithIntl as render } from '../../test/renderWithIntl';
import { type Post } from '../../types/post';

const useFetchDraftsMock = vi.hoisted(() => vi.fn());
vi.mock('../../Hooks/useFetchDrafts', () => ({ default: useFetchDraftsMock }));
vi.mock('../PostOwnerActions/postOwnerActions', () => ({
  default: ({ id }: { id: string }) => <span data-testid={`actions-${id}`} />,
}));

import OwnerDrafts from './ownerDrafts';

const draft = { id: 'd1', title: 'Half-written', summary: 'Soon.', category: 'bread', tags: [] } as unknown as Post;

const renderDrafts = () =>
  render(
    <MemoryRouter>
      <OwnerDrafts onChanged={() => undefined} />
    </MemoryRouter>,
  );

describe('OwnerDrafts', () => {
  it('lists each draft with a link to its editor and its owner actions', () => {
    useFetchDraftsMock.mockReturnValue({ drafts: [draft], loading: false, error: null, reload: vi.fn() });

    renderDrafts();

    expect(screen.getByRole('heading', { level: 2, name: 'Drafts' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Half-written' })).toHaveAttribute('href', '/blog/d1/edit');
    expect(screen.getByTestId('actions-d1')).toBeInTheDocument();
  });

  it('renders nothing when there are no drafts', () => {
    useFetchDraftsMock.mockReturnValue({ drafts: [], loading: false, error: null, reload: vi.fn() });

    const { container } = renderDrafts();

    expect(container).toBeEmptyDOMElement();
  });

  it('renders nothing while loading or when loading fails', () => {
    useFetchDraftsMock.mockReturnValue({ drafts: [draft], loading: true, error: null, reload: vi.fn() });
    const loading = renderDrafts();
    expect(loading.container).toBeEmptyDOMElement();
    loading.unmount();

    useFetchDraftsMock.mockReturnValue({ drafts: [], loading: false, error: 'Request failed: 500', reload: vi.fn() });
    const failed = renderDrafts();
    expect(failed.container).toBeEmptyDOMElement();
  });
});
