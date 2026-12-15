import type { TOrder } from '@utils-types';
import type { ReactNode } from 'react';

export type ProfileOrdersUIProps = {
  orders: TOrder[];
  children?: ReactNode;
};
