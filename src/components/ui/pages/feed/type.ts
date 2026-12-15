import type { TOrder } from '@utils-types';
import type { ReactNode } from 'react';

export type FeedUIProps = {
  orders: TOrder[];
  children?: ReactNode;
  handleGetFeeds: () => void;
};
