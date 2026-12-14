import { loadFeed, loadHistory } from '@slices/feed';
import { useEffect } from 'react';

import { useDispatch } from '@services/store';

const refreshInterval = 5000;

export const useOrders = (source: 'feed' | 'history'): void => {
  const dispatch = useDispatch();
  useEffect(() => {
    const refresh = (): void => {
      if (source === 'feed') void dispatch(loadFeed());
      else void dispatch(loadHistory());
    };
    refresh();
    const timer = setInterval(refresh, refreshInterval);
    return (): void => clearInterval(timer);
  }, [dispatch, source]);
};
