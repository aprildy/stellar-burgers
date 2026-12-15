import { createSlice, nanoid, type PayloadAction } from '@reduxjs/toolkit';

import { submitOrder } from './orders';
import { logout } from './user';

import type {
  TConstructorState,
  TConstructorIngredient,
  TIngredient,
} from '@utils-types';

const initialState: TConstructorState & { orderRequestId?: string } = {
  bun: null,
  ingredients: [],
};
const burgerSlice = createSlice({
  name: 'burger',
  initialState,
  reducers: {
    addIngredient: {
      prepare: (ingredient: TIngredient) => ({
        payload: { ...ingredient, id: nanoid() },
      }),
      reducer(state, { payload }: PayloadAction<TConstructorIngredient>) {
        if (payload.type === 'bun') state.bun = payload;
        else state.ingredients.push(payload);
      },
    },
    removeIngredient(state, { payload }: PayloadAction<string>) {
      state.ingredients = state.ingredients.filter((item) => item.id !== payload);
    },
    moveIngredient(
      { ingredients },
      { payload }: PayloadAction<{ from: number; to: number }>
    ) {
      const { from, to } = payload;
      if (!ingredients[from] || !ingredients[to]) return;
      ingredients.splice(to, 0, ingredients.splice(from, 1)[0]);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(submitOrder.pending, (state, { meta }) => {
        state.orderRequestId = meta.requestId;
      })
      .addCase(submitOrder.fulfilled, (state, { meta }) => {
        if (state.orderRequestId === meta.requestId) return initialState;
      })
      .addCase(submitOrder.rejected, (state, { meta }) => {
        if (state.orderRequestId === meta.requestId) state.orderRequestId = undefined;
      })
      .addCase(logout.fulfilled, (state) => {
        state.orderRequestId = undefined;
      });
  },
});
export const { addIngredient, removeIngredient, moveIngredient } = burgerSlice.actions;
export default burgerSlice.reducer;
