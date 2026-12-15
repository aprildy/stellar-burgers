import { selectFeed } from '@selectors';
import { loadFeed } from '@slices/feed';
import { Preloader } from '@ui';
import { FeedUI } from '@ui-pages';

import { useOrders } from '@hooks/useOrders';
import { useDispatch, useSelector } from '@services/store';

export const Feed = (): React.JSX.Element => {
  const dispatch = useDispatch();
  const { orders, hasLoaded, isLoading, error } = useSelector(selectFeed);
  useOrders('feed');
  return (
    <FeedUI orders={orders} handleGetFeeds={() => void dispatch(loadFeed())}>
      {isLoading && !hasLoaded && <Preloader />}
      {Boolean(error) && <p role="alert">Не удалось обновить ленту</p>}
    </FeedUI>
  );
};
