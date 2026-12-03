import { useAuth } from '../Context/AuthContext';

export function useIsOwner(): boolean {
  const { user } = useAuth();
  const ownerUid = import.meta.env.VITE_OWNER_UID;
  return Boolean(user && ownerUid && user.uid === ownerUid);
}
