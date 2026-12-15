import type { RootState } from './store';
export const selectSession = (state: RootState): RootState['user'] => state.user;
export const selectCatalog = (state: RootState): RootState['catalog'] => state.catalog;
export const selectIngredients = (
  state: RootState
): RootState['catalog']['ingredients'] => state.catalog.ingredients;
export const selectBurger = (state: RootState): RootState['burger'] => state.burger;
export const selectOrder = (state: RootState): RootState['orders'] => state.orders;
export const selectFeed = (state: RootState): RootState['feed']['publicList'] =>
  state.feed.publicList;
export const selectHistory = (state: RootState): RootState['feed']['history'] =>
  state.feed.history;
export const selectOrderDetails = (state: RootState): RootState['feed'] => state.feed;

export const selectCatalogMessage = (state: RootState): string | null => {
  const { ingredients, isLoading, error } = selectCatalog(state);
  if (isLoading) return 'Загружаем ингредиенты…';
  if (error) return 'Не удалось загрузить ингредиенты';
  return ingredients.length ? null : 'Нет ингредиентов';
};
