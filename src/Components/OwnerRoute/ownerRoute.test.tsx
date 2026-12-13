import { screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { renderWithIntl as render } from '../../test/renderWithIntl';

const authState = vi.hoisted(() => ({ user: undefined as unknown }));
const ownerState = vi.hoisted(() => ({ isOwner: false }));

vi.mock('../../Context/AuthContext', () => ({ useAuth: () => ({ user: authState.user }) }));
vi.mock('../../Hooks/useIsOwner', () => ({ useIsOwner: () => ownerState.isOwner }));

import OwnerRoute from './ownerRoute';

const secretEditor = 'secret editor';

const renderRoute = () =>
  render(
    <MemoryRouter>
      <OwnerRoute>
        <p>{secretEditor}</p>
      </OwnerRoute>
    </MemoryRouter>,
  );

describe('OwnerRoute', () => {
  it('shows a loading status, not the editor or not-found, while auth is resolving', () => {
    authState.user = undefined;
    ownerState.isOwner = false;

    renderRoute();

    expect(screen.getByRole('status')).toHaveTextContent('Loading…');
    expect(screen.queryByText(secretEditor)).not.toBeInTheDocument();
  });

  it('shows the not-found page to a signed-out visitor', () => {
    authState.user = null;
    ownerState.isOwner = false;

    renderRoute();

    expect(screen.queryByText(secretEditor)).not.toBeInTheDocument();
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1, name: "This page didn't rise" })).toBeInTheDocument();
  });

  it('shows the not-found page to a signed-in non-owner', () => {
    authState.user = { uid: 'someone-else' };
    ownerState.isOwner = false;

    renderRoute();

    expect(screen.queryByText(secretEditor)).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1, name: "This page didn't rise" })).toBeInTheDocument();
  });

  it('shows the children to the owner', () => {
    authState.user = { uid: 'owner' };
    ownerState.isOwner = true;

    renderRoute();

    expect(screen.getByText(secretEditor)).toBeInTheDocument();
  });
});
