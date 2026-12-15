import { combineReducers } from '@reduxjs/toolkit';

import burger from './slices/burger';
import feed from './slices/feed';
import catalog from './slices/ingredients';
import orders from './slices/orders';
import user from './slices/user';

export const rootReducer = combineReducers({
  catalog,
  burger,
  user,
  orders,
  feed,
});
