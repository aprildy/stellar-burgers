import { describe, expect, test } from '@jest/globals';

import burgerReducer, {
  addIngredient,
  moveIngredient,
  removeIngredient,
} from '../burger';
import { submitOrder } from '../orders';
import { logout } from '../user';
import { bun, patty } from './fixtures';

import type { TOrder } from '@utils-types';

const emptyBurger = { bun: null, ingredients: [] };
const selectedBun = { ...bun, id: 'selected-bun' };
const firstPatty = { ...patty, id: 'first' };
const secondPatty = { ...patty, id: 'second' };
const burger = { bun: selectedBun, ingredients: [firstPatty, secondPatty] };

describe('Редьюсер конструктора бургера', () => {
  test('возвращает пустой конструктор для неизвестного экшена', () => {
    expect(burgerReducer(undefined, { type: 'UNKNOWN' })).toEqual(emptyBurger);
  });

  test('помещает булку отдельно от начинок', () => {
    const action = addIngredient(bun);
    expect(burgerReducer(emptyBurger, action)).toEqual({
      bun: action.payload,
      ingredients: [],
    });
  });

  test('заменяет булку и сохраняет начинки', () => {
    const action = addIngredient({ ...bun, _id: 'other-bun', name: 'Другая булка' });
    expect(burgerReducer(burger, action)).toEqual({ ...burger, bun: action.payload });
  });

  test('добавляет одинаковые начинки с разными идентификаторами', () => {
    const first = addIngredient(patty);
    const second = addIngredient(patty);
    const state = burgerReducer(emptyBurger, first);

    expect(first.payload.id).not.toBe(second.payload.id);
    expect(burgerReducer(state, second)).toEqual({
      bun: null,
      ingredients: [first.payload, second.payload],
    });
  });

  test.each([
    { id: firstPatty.id, remaining: secondPatty },
    { id: secondPatty.id, remaining: firstPatty },
  ])('удаляет только начинку с id "$id" из двух одинаковых', ({ id, remaining }) => {
    expect(burgerReducer(burger, removeIngredient(id))).toEqual({
      bun: selectedBun,
      ingredients: [remaining],
    });
  });

  test('меняет местами первые две начинки и оставляет третью на месте', () => {
    const thirdPatty = { ...patty, id: 'third' };
    const state = { ...burger, ingredients: [firstPatty, secondPatty, thirdPatty] };
    const action = moveIngredient({ from: 0, to: 1 });

    expect(burgerReducer(state, action)).toEqual({
      bun: selectedBun,
      ingredients: [secondPatty, firstPatty, thirdPatty],
    });
  });

  test.each([
    { from: -1, to: 0 },
    { from: 1, to: 2 },
  ])('сохраняет порядок при выходе за границы ($from → $to)', (positions) => {
    expect(burgerReducer(burger, moveIngredient(positions))).toEqual(burger);
  });
});

describe('Конструктор при оформлении заказа', () => {
  const requestId = 'order-request';
  const pendingBurger = { ...burger, orderRequestId: requestId };
  const ids = [bun._id, patty._id, patty._id, bun._id];
  const order: TOrder = {
    _id: 'order',
    number: 123456,
    name: 'Краторный бургер',
    status: 'done',
    ingredients: ids,
    createdAt: '2026-01-01T10:00:00.000Z',
    updatedAt: '2026-01-01T10:00:00.000Z',
  };

  test('pending запоминает идентификатор запроса и сохраняет бургер', () => {
    expect(burgerReducer(burger, submitOrder.pending(requestId, ids))).toEqual(
      pendingBurger
    );
  });

  test('fulfilled очищает конструктор после успешного оформления', () => {
    const action = submitOrder.fulfilled(order, requestId, ids);
    expect(burgerReducer(pendingBurger, action)).toEqual(emptyBurger);
  });

  test('rejected сбрасывает идентификатор запроса и сохраняет бургер', () => {
    const action = submitOrder.rejected(new Error('Ошибка заказа'), requestId, ids);
    expect(burgerReducer(pendingBurger, action)).toEqual(burger);
  });

  test('игнорирует ошибку предыдущего запроса во время нового', () => {
    const action = submitOrder.rejected(new Error('Ошибка заказа'), 'old-request', ids);
    expect(burgerReducer(pendingBurger, action)).toEqual(pendingBurger);
  });

  test('при выходе сбрасывает запрос и игнорирует запоздалый ответ', () => {
    const state = burgerReducer(
      pendingBurger,
      logout.fulfilled(null, 'logout', undefined)
    );
    expect(state).toEqual(burger);
    expect(burgerReducer(state, submitOrder.fulfilled(order, requestId, ids))).toEqual(
      burger
    );
  });
});
