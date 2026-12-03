import { renderHook } from '@testing-library/react';
import type { User } from 'firebase/auth';
import { useIsOwner } from './useIsOwner';
import { useAuth } from '../Context/AuthContext';

vi.mock('../Context/AuthContext', () => ({ useAuth: vi.fn() }));

const mockUser = (user: Partial<User> | null | undefined) =>
  vi.mocked(useAuth).mockReturnValue({ user: user as User | null | undefined });

describe('useIsOwner', () => {
  beforeEach(() => {
    vi.stubEnv('VITE_OWNER_UID', 'owner-uid');
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('is true when the signed-in uid matches VITE_OWNER_UID', () => {
    mockUser({ uid: 'owner-uid' });
    const { result } = renderHook(() => useIsOwner());
    expect(result.current).toBe(true);
  });

  it('is false for a signed-in user with a different uid', () => {
    mockUser({ uid: 'someone-else' });
    const { result } = renderHook(() => useIsOwner());
    expect(result.current).toBe(false);
  });

  it('is false while auth is loading or when logged out', () => {
    mockUser(undefined);
    expect(renderHook(() => useIsOwner()).result.current).toBe(false);
    mockUser(null);
    expect(renderHook(() => useIsOwner()).result.current).toBe(false);
  });

  it('is false for everyone when VITE_OWNER_UID is unset or empty', () => {
    vi.stubEnv('VITE_OWNER_UID', '');
    mockUser({ uid: '' });
    expect(renderHook(() => useIsOwner()).result.current).toBe(false);
    mockUser({ uid: 'owner-uid' });
    expect(renderHook(() => useIsOwner()).result.current).toBe(false);
  });
});
