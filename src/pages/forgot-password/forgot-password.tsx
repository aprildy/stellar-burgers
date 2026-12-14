import { selectSession } from '@selectors';
import { forgotPassword } from '@slices/user';
import { Preloader } from '@ui';
import { ForgotPasswordUI } from '@ui-pages';
import { useState, type SyntheticEvent } from 'react';
import { useNavigate } from 'react-router-dom';

import { useDispatch, useSelector } from '@services/store';

export const ForgotPassword = (): React.JSX.Element => {
  const [email, setEmail] = useState('');

  const navigate = useNavigate();

  const dispatch = useDispatch();
  const { isLoading, error } = useSelector(selectSession);
  const handleSubmit = (e: SyntheticEvent): void => {
    e.preventDefault();
    if (isLoading) return;
    void dispatch(forgotPassword({ email })).then((result) => {
      if (forgotPassword.fulfilled.match(result))
        void navigate('/reset-password', { replace: true });
    });
  };
  if (isLoading) return <Preloader />;
  return (
    <ForgotPasswordUI
      errorText={error}
      email={email}
      setEmail={setEmail}
      handleSubmit={handleSubmit}
    />
  );
};
