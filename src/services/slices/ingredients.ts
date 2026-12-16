import { getIngredientsApi } from '@api';
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

import { resolveIngredientImages } from '@utils/ingredient-images';

import type { TIngredient } from '@utils-types';

type CatalogState = {
  ingredients: TIngredient[];
  isLoading: boolean;
  error: string | null;
};
const initialState: CatalogState = { ingredients: [], isLoading: false, error: null };
export const loadIngredients = createAsyncThunk(
  'catalog/load',
  async () => (await getIngredientsApi()).map(resolveIngredientImages),
  {
    condition: (_, { getState }) =>
      !(getState() as { catalog: CatalogState }).catalog.isLoading,
  }
);
const catalogSlice = createSlice({
  name: 'catalog',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(loadIngredients.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(loadIngredients.fulfilled, (state, { payload }) => {
        state.ingredients = payload;
        state.isLoading = false;
      })
      .addCase(loadIngredients.rejected, (state, { error }) => {
        state.isLoading = false;
        state.error = error.message?.trim()
          ? error.message
          : 'Ошибка загрузки ингредиентов';
      });
  },
});
export default catalogSlice.reducer;
