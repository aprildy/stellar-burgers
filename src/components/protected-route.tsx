import { selectSession } from '@selectors';
import { Preloader } from '@ui';
import { Navigate, Outlet, useLocation } from 'react-router-dom';

import { useSelector } from '@services/store';

export const ProtectedRoute = ({
  guestOnly = false,
}: {
  guestOnly?: boolean;
}): React.JSX.Element => {
  const { user, checked } = useSelector(selectSession);
  const location = useLocation();
  if (!checked) return <Preloader />;
  if (!guestOnly && !user)
    return (
      <Navigate
        replace
        to="/login"
        state={{ from: location.pathname + location.search + location.hash }}
      />
    );
  if (guestOnly && user)
    return (
      <Navigate replace to={(location.state as { from?: string } | null)?.from ?? '/'} />
    );
  return <Outlet />;
};
