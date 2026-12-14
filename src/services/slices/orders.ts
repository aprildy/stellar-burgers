import { orderBurgerApi } from '@api';
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';

import { logout } from './user';

import type { TOrder } from '@utils-types';

export const submitOrder = createAsyncThunk('orders/submit', async (ids: string[]) => {
  const { order } = await orderBurgerApi(ids);
  return order;
});

type OrderState = {
  orderRequest: boolean;
  orderModalData: TOrder | null;
  error?: string;
};
const initialState: OrderState = { orderRequest: false, orderModalData: null };
const orderSlice = createSlice({
  name: 'orders',
  initialState,
  reducers: { closeOrder: () => initialState },
  extraReducers: (builder) => {
    builder
      .addCase(submitOrder.pending, (state) => {
        state.orderRequest = true;
        state.error = undefined;
      })
      .addCase(submitOrder.fulfilled, (state, { payload }) => {
        state.orderRequest = false;
        state.orderModalData = payload;
      })
      .addCase(submitOrder.rejected, (state, { error }) => {
        state.orderRequest = false;
        state.error = error.message;
      })
      .addCase(logout.fulfilled, () => initialState);
  },
});
export const { closeOrder } = orderSlice.actions;
export default orderSlice.reducer;
