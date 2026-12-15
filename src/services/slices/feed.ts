import { getFeedsApi, getOrdersApi, getOrderByNumberApi } from '@api';
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';

import { logout } from './user';

import type { TFeedState, TOrder } from '@utils-types';

type FeedState = {
  publicList: TFeedState & { hasLoaded: boolean };
  history: {
    orders: TOrder[];
    isLoading: boolean;
    hasLoaded: boolean;
    requestId?: string;
    error?: string;
  };
  orderRequestId?: string;
  order: TOrder | null;
  orderError?: string;
};

const initialState: FeedState = {
  publicList: {
    orders: [],
    total: 0,
    totalToday: 0,
    hasLoaded: false,
    isLoading: false,
    error: null,
  },
  history: { orders: [], isLoading: false, hasLoaded: false },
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
        state.publicList = {
          ...payload,
          isLoading: false,
          hasLoaded: true,
          error: null,
        };
      })
      .addCase(loadFeed.rejected, (state, { error }) => {
        state.publicList.isLoading = false;
        state.publicList.error = error.message;
      })
      .addCase(loadHistory.pending, (state, { meta }) => {
        state.history.requestId = meta.requestId;
        state.history.isLoading = true;
        state.history.error = undefined;
      })
      .addCase(loadHistory.fulfilled, (state, { payload, meta }) => {
        if (state.history.requestId !== meta.requestId) return;
        state.history = { orders: payload, isLoading: false, hasLoaded: true };
      })
      .addCase(loadHistory.rejected, (state, { error, meta }) => {
        if (state.history.requestId !== meta.requestId) return;
        state.history.requestId = undefined;
        state.history.isLoading = false;
        state.history.error = error.message;
      })
      .addCase(loadOrder.pending, (state, { meta }) => {
        state.orderRequestId = meta.requestId;
        state.order = null;
        state.orderError = undefined;
      })
      .addCase(loadOrder.fulfilled, (state, { payload, meta }) => {
        if (state.orderRequestId !== meta.requestId) return;
        state.orderRequestId = undefined;
        state.order = payload;
      })
      .addCase(loadOrder.rejected, (state, { error, meta }) => {
        if (state.orderRequestId !== meta.requestId) return;
        state.orderRequestId = undefined;
        if (!meta.aborted) state.orderError = error.message;
      })
      .addCase(logout.fulfilled, () => initialState);
  },
});
export default feedSlice.reducer;
