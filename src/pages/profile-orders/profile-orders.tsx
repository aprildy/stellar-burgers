import { selectHistory } from '@selectors';
import { Preloader } from '@ui';
import { ProfileOrdersUI } from '@ui-pages';

import { useOrders } from '@hooks/useOrders';
import { useSelector } from '@services/store';

export const ProfileOrders = (): React.JSX.Element => {
  const { orders, hasLoaded, isLoading, error } = useSelector(selectHistory);
  useOrders('history');
  return (
    <ProfileOrdersUI orders={orders}>
      {isLoading && !hasLoaded && <Preloader />}
      {error && <p role="alert">Не удалось обновить историю</p>}
    </ProfileOrdersUI>
  );
};
