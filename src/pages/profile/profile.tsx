import { selectSession } from '@selectors';
import { clearError, updateUser } from '@slices/user';
import { Preloader } from '@ui';
import { ProfileUI } from '@ui-pages';
import { type SyntheticEvent, useState } from 'react';

import { useSelector, useDispatch } from '@services/store';

import type { TRegisterData } from '@api';

export const Profile = (): React.JSX.Element | null => {
  const dispatch = useDispatch();
  const { user, isLoading } = useSelector(selectSession);
  const [draft, setDraft] = useState<TRegisterData | null>(null);
  if (!user) return null;
  const formValue = draft ?? { name: user.name, email: user.email, password: '' };
  const changes: Partial<TRegisterData> = {};
  if (formValue.name !== user.name) changes.name = formValue.name;
  if (formValue.email !== user.email) changes.email = formValue.email;
  if (formValue.password) changes.password = formValue.password;
  const isFormChanged = Object.keys(changes).length > 0;
  const handleSubmit = (e: SyntheticEvent): void => {
    e.preventDefault();
    if (isLoading || !isFormChanged) return;
    void dispatch(updateUser(changes)).then((result) => {
      if (updateUser.fulfilled.match(result)) setDraft(null);
    });
  };
  const handleCancel = (): void => {
    setDraft(null);
    dispatch(clearError());
  };
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
    setDraft({ ...formValue, [e.target.name]: e.target.value });
  };
  if (isLoading) return <Preloader />;
  return (
    <ProfileUI
      formValue={formValue}
      isFormChanged={isFormChanged}
      handleCancel={handleCancel}
      handleSubmit={handleSubmit}
      handleInputChange={handleInputChange}
    />
  );
};
