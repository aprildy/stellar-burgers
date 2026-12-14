import { combineReducers } from '@reduxjs/toolkit';

import burger from './slices/burger';
import catalog from './slices/ingredients';

export const rootReducer = combineReducers({
  catalog,
  burger,
});
