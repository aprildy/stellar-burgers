import {
  forgotPasswordApi,
  resetPasswordApi,
  loginUserApi,
  registerUserApi,
  getUserApi,
  logoutApi,
  updateUserApi,
  refreshToken,
  resetRefreshSession,
  type TLoginData,
  type TRegisterData,
} from '@api';
import {
  createAsyncThunk,
  createSlice,
  type PayloadAction,
  type SerializedError,
} from '@reduxjs/toolkit';

import { getCookie, setCookie, deleteCookie } from '@utils/cookie';

import type { TUser } from '@utils-types';

type SessionState = {
  user: TUser | null;
  checked: boolean;
  redirectAfterLogout: boolean;
  isLoading: boolean;
  error?: string;
};
const initialState: SessionState = {
  user: null,
  checked: false,
  isLoading: false,
  redirectAfterLogout: false,
};

const saveSession = ({
  accessToken,
  refreshToken,
  user,
}: Awaited<ReturnType<typeof loginUserApi>>): TUser => {
  resetRefreshSession();
  setCookie('accessToken', accessToken);
  localStorage.setItem('refreshToken', refreshToken);
  return user;
};
export const restoreSession = createAsyncThunk(
  'user/restore',
  async () => {
    if (!getCookie('accessToken')) {
      if (!localStorage.getItem('refreshToken')) return null;
      await refreshToken();
    }
    return (await getUserApi()).user;
  },
  {
    condition: (_, { getState }) =>
      !(getState() as { user: SessionState }).user.isLoading,
  }
);
export const login = createAsyncThunk('user/login', async (data: TLoginData) =>
  saveSession(await loginUserApi(data))
);
export const register = createAsyncThunk('user/register', async (data: TRegisterData) =>
  saveSession(await registerUserApi(data))
);
export const updateUser = createAsyncThunk(
  'user/update',
  async (data: Partial<TRegisterData>) => {
    const response = await updateUserApi(data);
    if (!response.success) throw new Error('Не удалось сохранить данные');
    return response.user;
  }
);
export const logout = createAsyncThunk('user/logout', async () => {
  const response = await logoutApi();
  if (!response.success) throw new Error('Не удалось выйти');
  resetRefreshSession();
  deleteCookie('accessToken');
  localStorage.removeItem('refreshToken');
  return null;
});
export const forgotPassword = createAsyncThunk('user/forgot', forgotPasswordApi);
export const resetPassword = createAsyncThunk('user/reset', resetPasswordApi);

const startLoading = (state: SessionState): void => {
  state.isLoading = true;
  state.error = undefined;
};

const saveUser = (state: SessionState, action: PayloadAction<TUser | null>): void => {
  state.user = action.payload;
  state.isLoading = false;
  state.checked = true;
  state.redirectAfterLogout = false;
};

const handleError = (state: SessionState, action: { error: SerializedError }): void => {
  state.isLoading = false;
  state.checked = true;
  state.error = action.error.message;
};

const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    completeLogoutRedirect(state) {
      state.redirectAfterLogout = false;
    },
    clearError(state) {
      state.error = undefined;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(restoreSession.pending, startLoading)
      .addCase(restoreSession.fulfilled, saveUser)
      .addCase(restoreSession.rejected, handleError)
      .addCase(login.pending, startLoading)
      .addCase(login.fulfilled, saveUser)
      .addCase(login.rejected, handleError)
      .addCase(register.pending, startLoading)
      .addCase(register.fulfilled, saveUser)
      .addCase(register.rejected, handleError)
      .addCase(updateUser.pending, startLoading)
      .addCase(updateUser.fulfilled, saveUser)
      .addCase(updateUser.rejected, handleError)
      .addCase(logout.pending, startLoading)
      .addCase(logout.fulfilled, (state, action) => {
        saveUser(state, action);
        state.redirectAfterLogout = true;
      })
      .addCase(logout.rejected, handleError)
      .addCase(forgotPassword.pending, startLoading)
      .addCase(forgotPassword.fulfilled, (state) => {
        state.isLoading = false;
      })
      .addCase(forgotPassword.rejected, handleError)
      .addCase(resetPassword.pending, startLoading)
      .addCase(resetPassword.fulfilled, (state) => {
        state.isLoading = false;
      })
      .addCase(resetPassword.rejected, handleError);
  },
});
export const { clearError, completeLogoutRedirect } = userSlice.actions;
export default userSlice.reducer;
