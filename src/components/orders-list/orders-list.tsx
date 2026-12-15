import { selectCatalogMessage } from '@selectors';
import { OrdersListUI } from '@ui';
import { memo } from 'react';

import { useSelector } from '@services/store';

import type { OrdersListProps } from './type';

export const OrdersList = memo(function OrdersList({
  orders,
}: OrdersListProps): React.JSX.Element {
  const catalogMessage = useSelector(selectCatalogMessage);
  const orderByDate = [...orders].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  return (
    <>
      {orders.length > 0 && catalogMessage && <p role="status">{catalogMessage}</p>}
      <OrdersListUI orderByDate={orderByDate} />
    </>
  );
});
