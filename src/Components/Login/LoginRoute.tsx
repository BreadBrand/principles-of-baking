import { useEffect, useEffectEvent } from 'react';
import { useNavigate } from 'react-router';

type LoginRouteProps = {
  openLogin: () => void;
};

const LoginRoute = ({ openLogin }: LoginRouteProps) => {
  const navigate = useNavigate();

  const showLogin = useEffectEvent(() => {
    openLogin();
    navigate('/', { replace: true });
  });

  useEffect(() => {
    showLogin();
  }, []);

  return null;
};

export default LoginRoute;
