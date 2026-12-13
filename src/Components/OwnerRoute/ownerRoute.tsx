import { type ReactNode } from 'react';
import { FormattedMessage } from 'react-intl';
import { useAuth } from '../../Context/AuthContext';
import { useIsOwner } from '../../Hooks/useIsOwner';
import NotFound from '../NotFound/notFound';

type OwnerRouteProps = {
  children: ReactNode;
};

const OwnerRoute = ({ children }: OwnerRouteProps) => {
  const { user } = useAuth();
  const isOwner = useIsOwner();

  if (user === undefined) {
    return (
      <p role="status">
        <FormattedMessage id="blog.loading" defaultMessage="Loading…" />
      </p>
    );
  }

  return isOwner ? <>{children}</> : <NotFound />;
};

export default OwnerRoute;
