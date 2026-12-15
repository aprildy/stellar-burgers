import { selectSession } from '@selectors';
import { resetPassword } from '@slices/user';
import { Preloader } from '@ui';
import { ResetPasswordUI } from '@ui-pages';
import { type SyntheticEvent, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

import { useDispatch, useSelector } from '@services/store';

export const ResetPassword = (): React.JSX.Element => {
  const navigate = useNavigate();
  const state = useLocation().state as { from?: string } | null;
  const [password, setPassword] = useState('');
  const [token, setToken] = useState('');

  const dispatch = useDispatch();
  const { isLoading, error } = useSelector(selectSession);
  const handleSubmit = (e: SyntheticEvent): void => {
    e.preventDefault();
    if (isLoading) return;
    void dispatch(resetPassword({ password, token })).then((result) => {
      if (resetPassword.fulfilled.match(result))
        void navigate('/login', { replace: true, state });
    });
  };
  if (isLoading) return <Preloader />;
  return (
    <ResetPasswordUI
      errorText={error}
      password={password}
      token={token}
      setPassword={setPassword}
      setToken={setToken}
      handleSubmit={handleSubmit}
    />
  );
};
