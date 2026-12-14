import { combineReducers } from '@reduxjs/toolkit';

import burger from './slices/burger';
import catalog from './slices/ingredients';
import user from './slices/user';

export const rootReducer = combineReducers({
  catalog,
  burger,
  user,
});
