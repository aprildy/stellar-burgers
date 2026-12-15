import * as api from '@api';
import { describe, expect, jest, test } from '@jest/globals';
import { configureStore } from '@reduxjs/toolkit';

import ingredientsReducer, { loadIngredients } from '../ingredients';
import { bun, patty } from './fixtures';

describe('Редьюсер каталога ингредиентов', () => {
  const requestId = 'catalog-request';
  const loadingState = { ingredients: [], isLoading: true, error: null };

  test('возвращает начальное состояние для неизвестного экшена', () => {
    expect(ingredientsReducer(undefined, { type: 'UNKNOWN' })).toEqual({
      ingredients: [],
      isLoading: false,
      error: null,
    });
  });

  test('pending запускает загрузку и сбрасывает предыдущую ошибку', () => {
    const state = { ingredients: [], isLoading: false, error: 'Ошибка сети' };
    const action = loadIngredients.pending(requestId, undefined);

    expect(ingredientsReducer(state, action)).toEqual(loadingState);
  });

  test('fulfilled сохраняет список ингредиентов и завершает загрузку', () => {
    const ingredients = [bun, patty];
    const action = loadIngredients.fulfilled(ingredients, requestId, undefined);

    expect(ingredientsReducer(loadingState, action)).toEqual({
      ingredients,
      isLoading: false,
      error: null,
    });
  });

  test('rejected завершает загрузку и сохраняет сообщение об ошибке', () => {
    const error = new Error('Ошибка сети');
    const action = loadIngredients.rejected(error, requestId, undefined);

    expect(ingredientsReducer(loadingState, action)).toEqual({
      ingredients: [],
      isLoading: false,
      error: error.message,
    });
  });

  test('rejected подставляет стандартный текст при пустом сообщении', () => {
    const action = loadIngredients.rejected(new Error(), requestId, undefined);
    expect(ingredientsReducer(loadingState, action).error).toBe(
      'Ошибка загрузки ингредиентов'
    );
  });
});

describe('Загрузка каталога', () => {
  test('два одновременных запуска загружают ингредиенты один раз', async () => {
    const store = configureStore({ reducer: { catalog: ingredientsReducer } });
    const getIngredients = jest.spyOn(api, 'getIngredientsApi').mockResolvedValue([bun]);

    try {
      const first = store.dispatch(loadIngredients());
      const second = store.dispatch(loadIngredients());
      await Promise.all([first, second]);

      expect(getIngredients).toHaveBeenCalledTimes(1);
      expect(store.getState().catalog.ingredients).toEqual([bun]);
    } finally {
      getIngredients.mockRestore();
    }
  });
});
