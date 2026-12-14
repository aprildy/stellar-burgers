import { getFeedsApi, getOrdersApi, getOrderByNumberApi } from '@api';
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';

import { logout } from './user';

import type { TFeedState, TOrder } from '@utils-types';

type FeedState = {
  publicList: TFeedState;
  history: { orders: TOrder[]; isLoading: boolean; error?: string };
  order: TOrder | null;
  orderError?: string;
};

const initialState: FeedState = {
  publicList: { orders: [], total: 0, totalToday: 0, isLoading: false, error: null },
  history: { orders: [], isLoading: false },
  order: null,
};

export const loadFeed = createAsyncThunk('feed/load', getFeedsApi, {
  condition: (_, { getState }) =>
    !(getState() as { feed: FeedState }).feed.publicList.isLoading,
});
export const loadHistory = createAsyncThunk('feed/history', getOrdersApi, {
  condition: (_, { getState }) =>
    !(getState() as { feed: FeedState }).feed.history.isLoading,
});
export const loadOrder = createAsyncThunk('feed/order', async (number: number) => {
  const { orders } = await getOrderByNumberApi(number);
  if (!orders?.length) throw new Error('Заказ не найден');
  return orders[0];
});

const feedSlice = createSlice({
  name: 'feed',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(loadFeed.pending, (state) => {
        state.publicList.isLoading = true;
        state.publicList.error = null;
      })
      .addCase(loadFeed.fulfilled, (state, { payload }) => {
        state.publicList = { ...payload, isLoading: false, error: null };
      })
      .addCase(loadFeed.rejected, (state, { error }) => {
        state.publicList.isLoading = false;
        state.publicList.error = error.message;
      })
      .addCase(loadHistory.pending, (state) => {
        state.history.isLoading = true;
        state.history.error = undefined;
      })
      .addCase(loadHistory.fulfilled, (state, { payload }) => {
        if (state.history.isLoading)
          state.history = { orders: payload, isLoading: false };
      })
      .addCase(loadHistory.rejected, (state, { error }) => {
        state.history.isLoading = false;
        state.history.error = error.message;
      })
      .addCase(loadOrder.pending, (state) => {
        state.order = null;
        state.orderError = undefined;
      })
      .addCase(loadOrder.fulfilled, (state, { payload }) => {
        state.order = payload;
      })
      .addCase(loadOrder.rejected, (state, { error, meta }) => {
        if (!meta.aborted) state.orderError = error.message;
      })
      .addCase(logout.fulfilled, () => initialState);
  },
});
export default feedSlice.reducer;
