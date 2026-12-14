import { combineReducers } from '@reduxjs/toolkit';

import catalog from './slices/ingredients';

export const rootReducer = combineReducers({
  catalog,
});
