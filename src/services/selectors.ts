import type { RootState } from './store';
export const selectSession = (state: RootState): RootState['user'] => state.user;
export const selectCatalog = (state: RootState): RootState['catalog'] => state.catalog;
export const selectIngredients = (
  state: RootState
): RootState['catalog']['ingredients'] => state.catalog.ingredients;
export const selectBurger = (state: RootState): RootState['burger'] => state.burger;
