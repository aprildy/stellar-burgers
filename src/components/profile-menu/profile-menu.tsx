import { selectSession } from '@selectors';
import { logout } from '@slices/user';
import { ProfileMenuUI } from '@ui';
import { useLocation } from 'react-router-dom';

import { useSelector, useDispatch } from '@services/store';

export const ProfileMenu = (): React.JSX.Element => {
  const { pathname } = useLocation();

  const dispatch = useDispatch();
  const { isLoading, error } = useSelector(selectSession);
  const handleLogout = (): void => {
    if (!isLoading) void dispatch(logout());
  };

  return (
    <>
      <ProfileMenuUI handleLogout={handleLogout} pathname={pathname} />
      {error && <p role="alert">{error}</p>}
    </>
  );
};
